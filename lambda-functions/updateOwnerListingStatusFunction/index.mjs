import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "PUT,OPTIONS"
};

export const handler = async (event) => {
  try {
    // Handle CORS preflight
    if (event.httpMethod === 'OPTIONS') {
      return { statusCode: 200, headers: corsHeaders, body: '' };
    }

    // Get owner ID from token
    const ownerId = event.requestContext.authorizer.claims.sub;

    // Parse request body
    const { listingId, newStatus, itemType } = JSON.parse(event.body);

    // Validation
    if (!listingId || !newStatus || !itemType) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Missing required fields: listingId, newStatus, itemType" })
      };
    }

    // Validate itemType
    if (itemType !== 'room' && itemType !== 'mess') {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Invalid itemType. Must be 'room' or 'mess'" })
      };
    }

    // Validate status
    const validStatuses = ['available', 'maintenance', 'unavailable'];
    if (!validStatuses.includes(newStatus)) {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` })
      };
    }

    // Determine table and primary key
    const tableName = itemType === 'room' ? (process.env.ROOMS_TABLE || 'Rooms') : (process.env.MESS_TABLE || 'Mess');
    const primaryKey = itemType === 'room' ? 'room_id' : 'mess_id';

    // First, verify the owner owns this listing
    const { Item: listing } = await docClient.send(new GetCommand({
      TableName: tableName,
      Key: { [primaryKey]: listingId }
    }));

    if (!listing) {
      return {
        statusCode: 404,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Listing not found" })
      };
    }

    if (listing.owner_id !== ownerId) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "You are not the owner of this listing" })
      };
    }

    // Update the listing status AND availability
    const isAvailable = newStatus === 'available';
    const params = {
      TableName: tableName,
      Key: { [primaryKey]: listingId },
      UpdateExpression: "SET #st = :s, availability = :avail, updated_at = :updated",
      ExpressionAttributeNames: { "#st": "status" },
      ExpressionAttributeValues: {
        ":s": newStatus,
        ":avail": isAvailable,
        ":updated": new Date().toISOString()
      },
      ReturnValues: "UPDATED_NEW"
    };

    await docClient.send(new UpdateCommand(params));

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: `Listing status updated to ${newStatus}` })
    };

  } catch (error) {
    console.error("Error updating listing status:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error updating listing status" })
    };
  }
};
