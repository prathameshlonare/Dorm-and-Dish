import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.USER_PROFILES_TABLE || "UserProfiles";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "PUT,OPTIONS"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
      return {
        statusCode: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" }),
      };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Forbidden: Only admins can perform this action." }),
      };
    }

    const ownerId = event.pathParameters?.ownerId;
    if (!ownerId) {
      return {
        statusCode: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Missing ownerId parameter" }),
      };
    }

    const { action, notes } = JSON.parse(event.body);
    
    // Validate action
    if (!action || !['approved', 'rejected'].includes(action)) {
      return {
        statusCode: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Invalid action. Must be 'approved' or 'rejected'" }),
      };
    }

    const params = {
      TableName: TABLE_NAME,
      Key: {
        user_id: ownerId
      },
      UpdateExpression: "set #vs = :verificationStatus, #notes = :verificationNotes, #updatedAt = :updatedAt",
      ExpressionAttributeNames: {
        "#vs": "verificationStatus",
        "#notes": "verificationNotes",
        "#updatedAt": "updatedAt"
      },
      ExpressionAttributeValues: {
        ":verificationStatus": action, // 'approved' or 'rejected'
        ":verificationNotes": notes || `Profile ${action} by admin`,
        ":updatedAt": new Date().toISOString()
      },
      ReturnValues: "ALL_NEW",
    };

    const result = await docClient.send(new UpdateCommand(params));
    
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ 
        message: `Owner profile has been ${action}.`,
        ...result.Attributes
      }),
    };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error verifying owner profile." }),
    };
  }
};