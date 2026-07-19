import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,PUT"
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
        headers: corsHeaders,
        body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" })
      };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Forbidden: Only admins can perform this action." }),
      };
    }

    // 2. Data Parse Kara
    const bookingId = event.pathParameters.bookingId; // URL madhun ID
    const { action } = JSON.parse(event.body || '{}'); // Body madhun action

    if (!bookingId || !action) {
        return {
            statusCode: 400,
            headers: corsHeaders,
            body: JSON.stringify({ message: "Missing bookingId or action." })
        };
    }

    // 3. Action Mapping (Optional: Action la Status madhe convert kara)
    // Jar tumhi frontend varun direct status pathvat asal ('cancelled'), tar he vapra.
    // Jar tumhi action pathvat asal ('cancel'), tar map kara.
    let newStatus = action;
    
    if (action === 'cancel') newStatus = 'cancelled';
    if (action === 'approve') newStatus = 'confirmed'; // Admin rarely approves, mostly cancels

    // 4. Update DynamoDB
    const params = {
      TableName: process.env.BOOKINGS_TABLE || "Bookings",
      Key: { booking_id: bookingId },
      UpdateExpression: "set #st = :s",
      ExpressionAttributeNames: { "#st": "status" },
      ExpressionAttributeValues: { ":s": newStatus },
      ReturnValues: "UPDATED_NEW",
    };

    // Apan adhi check karu ki booking exist karte ka (Optional pan changle)
    // Pan direct update kela tari chalel.

    await docClient.send(new UpdateCommand(params));

    // 5. Success Response
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: `Booking status updated to ${newStatus} by Admin.` }),
    };

  } catch (error) {
    console.error("Error updating booking:", error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Internal Server Error" }),
    };
  }
};