import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS"
};

export const handler = async (event) => {
  console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers: corsHeaders, body: '' };
    }

    const claims = event.requestContext?.authorizer?.claims || event.requestContext || {};
    const ownerId = claims.sub;

    if (!ownerId) {
      return { statusCode: 401, headers: corsHeaders, body: JSON.stringify({ message: "Unauthorized" }) };
    }

    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('owner')) {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Forbidden: Only owners can delete mess listings." })
      };
    }

    const messId = event.pathParameters?.messId || event.pathParameters?.id;

    if (!messId) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Missing messId in path" })
      };
    }

    // First, verify the owner owns this mess
    const { Item: mess } = await docClient.send(new GetCommand({
      TableName: process.env.MESS_TABLE || "Mess",
      Key: { mess_id: messId }
    }));

    if (!mess) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Mess not found" })
      };
    }

    if (mess.owner_id !== ownerId) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "You are not the owner of this mess" })
      };
    }

    // Delete the mess
    await docClient.send(new DeleteCommand({
      TableName: process.env.MESS_TABLE || "Mess",
      Key: { mess_id: messId }
    }));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Mess deleted successfully" })
    };

  } catch (error) {
    console.error("Error deleting mess:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error deleting mess" })
    };
  }
};
