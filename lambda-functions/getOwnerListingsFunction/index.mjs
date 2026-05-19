import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
  // CORS Preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    // 1. Get Owner ID from Token (Auth required)
    const ownerId = event.requestContext?.authorizer?.claims?.sub;
    
    if (!ownerId) {
      return { 
          statusCode: 401, 
          headers: corsHeaders, 
          body: JSON.stringify({ message: "Unauthorized" }) 
      };
    }

    // Query Parameter check kara (?type=room kiva ?type=mess)
    // Default 'all'
    const type = event.queryStringParameters?.type || 'all';

    let rooms = [];
    let mess = [];

    // 2. Fetch Rooms (Jar type 'room' kiva 'all' asel)
    if (type === 'room' || type === 'all') {
        const roomParams = {
            TableName: process.env.ROOMS_TABLE || "Rooms",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };
        const roomData = await docClient.send(new ScanCommand(roomParams));
        rooms = roomData.Items || [];
    }

    // 3. Fetch Mess (Jar type 'mess' kiva 'all' asel)
    if (type === 'mess' || type === 'all') {
        const messParams = {
            TableName: process.env.MESS_TABLE || "Mess",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };
        const messData = await docClient.send(new ScanCommand(messParams));
        mess = messData.Items || [];
    }

    // 4. Return Data
    // Jar specific type magitla asel, tar direct array pathva (sope handling sathi)
    if (type === 'room') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify(rooms) // Direct array of rooms
        };
    }
    
    if (type === 'mess') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify(mess) // Direct array of mess
        };
    }

    // Default object pathva
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ rooms, mess })
    };

  } catch (error) {
    console.error("Error fetching owner listings:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error fetching listings" })
    };
  }
};