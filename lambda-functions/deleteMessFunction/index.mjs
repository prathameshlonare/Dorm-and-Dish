import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, DeleteCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS"
};

export const handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  try {
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers: corsHeaders, body: '' };
    }

    const claims = event.requestContext?.authorizer?.claims || event.requestContext || {};
    const ownerId = claims.sub;

    if (!ownerId) {
      return { statusCode: 401, headers: corsHeaders, body: JSON.stringify({ message: "Unauthorized" }) };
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
      TableName: "Mess",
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
      TableName: "Mess",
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
      body: JSON.stringify({ message: "Error deleting mess", error: error.message })
    };
  }
};
