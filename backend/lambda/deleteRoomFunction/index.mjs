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
        body: JSON.stringify({ message: "Forbidden: Only owners can delete room listings." })
      };
    }

    const roomId = event.pathParameters?.roomId || event.pathParameters?.id;

    if (!roomId) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Missing roomId in path" })
      };
    }

    // First, verify the owner owns this room
    const { Item: room } = await docClient.send(new GetCommand({
      TableName: process.env.ROOMS_TABLE || "Rooms",
      Key: { room_id: roomId }
    }));

    if (!room) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Room not found" })
      };
    }

    if (room.owner_id !== ownerId) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "You are not the owner of this room" })
      };
    }

    // Delete the room
    await docClient.send(new DeleteCommand({
      TableName: process.env.ROOMS_TABLE || "Rooms",
      Key: { room_id: roomId }
    }));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Room deleted successfully" })
    };

  } catch (error) {
    console.error("Error deleting room:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error deleting room" })
    };
  }
};
