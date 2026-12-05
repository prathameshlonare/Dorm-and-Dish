import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "PUT,OPTIONS" // Allow PUT method
};

export const handler = async (event) => {
    try {
        const claims = event.requestContext?.authorizer?.claims;
        if (!claims) {
            return {
                statusCode: 401,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" })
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

    // Request body madhun data ghya
    const { listingId, newStatus, itemType } = JSON.parse(event.body);

    // Validation
    if (!listingId || !newStatus || !itemType) {
        return {
            statusCode: 400, // Bad Request
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "Missing required fields: listingId, newStatus, itemType." }),
        };
    }

    // Table name aani key dynamically decide kara
    const tableName = itemType === 'room' ? (process.env.ROOMS_TABLE || 'Rooms') : (process.env.MESS_TABLE || 'Mess');
    const primaryKey = itemType === 'room' ? 'room_id' : 'mess_id';

    const params = {
      TableName: tableName,
      Key: {
        [primaryKey]: listingId, // Use the dynamic primary key
      },
      UpdateExpression: "set #st = :s",
      ExpressionAttributeNames: {
        "#st": "status",
      },
      ExpressionAttributeValues: {
        ":s": newStatus, // 'approved' or 'rejected'
      },
      ReturnValues: "UPDATED_NEW",
    };

    await docClient.send(new UpdateCommand(params));

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Listing status updated to ${newStatus}` }),
    };

  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error updating listing status." }),
    };
  }
};