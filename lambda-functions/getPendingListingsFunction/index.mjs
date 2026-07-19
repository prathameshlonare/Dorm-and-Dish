import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token"
};

export const handler = async (event) => {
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
        body: JSON.stringify({ message: "Forbidden: Only admins can access this resource." }),
      };
    }

    // --- NAVIN LOGIC ---

    // 1. Scan the Rooms table for pending items
    const roomsParams = {
      TableName: process.env.ROOMS_TABLE || "Rooms",
      FilterExpression: "#st = :statusValue",
      ExpressionAttributeNames: { "#st": "status" },
      ExpressionAttributeValues: { ":statusValue": "pending" }
    };
    const roomsCommand = new ScanCommand(roomsParams);
    const roomsResponse = await docClient.send(roomsCommand);
    // Add an itemType to each room object
    const pendingRooms = roomsResponse.Items.map(item => ({ ...item, itemType: 'room' }));


    // 2. Scan the Mess table for pending items
    const messParams = {
      TableName: process.env.MESS_TABLE || "Mess",
      FilterExpression: "#st = :statusValue",
      ExpressionAttributeNames: { "#st": "status" },
      ExpressionAttributeValues: { ":statusValue": "pending" }
    };
    const messCommand = new ScanCommand(messParams);
    const messResponse = await docClient.send(messCommand);
    // Add an itemType to each mess object
    const pendingMess = messResponse.Items.map(item => ({ ...item, itemType: 'mess' }));

    // 3. Combine both results into a single array
    const allPendingListings = [...pendingRooms, ...pendingMess];


    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(allPendingListings),
    };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error fetching pending listings." }),
    };
  }
};