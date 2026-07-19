import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Define CORS headers centrally
const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,POST"
};

export const handler = async (event) => {
  console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ message: 'CORS OK' })
    };
  }

  try {
    // 1. Security Check: Fakt student booking karu shakto
    const userClaims = event.requestContext.authorizer.claims;
    const userGroups = userClaims['cognito:groups'] || [];
    const userId = userClaims.sub; // The student's ID

    // 'student' role 'custom:role' madhun check karu kiwa group madhun
    const userRole = userClaims['custom:role'];
    if (userRole !== 'student' && !userGroups.includes('student')) {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Forbidden: Only students can create bookings." }),
      };
    }

    // 2. Request body madhun data ghya
    const { itemId, itemType, startDate, endDate, note } = JSON.parse(event.body);

    // 3. Validation
    if (!itemId || !itemType || !startDate) {
        return {
            statusCode: 400,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "Missing required fields: itemId, itemType, or startDate." }),
        };
    }

    // 4. Booking object tayar kara
    const bookingId = randomUUID();
    const timestamp = new Date().toISOString();

    // Mess bookings are instant (confirmed), room bookings need owner approval
    const isMess = itemType === 'mess';
    const bookingStatus = isMess ? 'confirmed' : 'pending';

    const params = {
      TableName: process.env.BOOKINGS_TABLE || "Bookings",
      Item: {
        booking_id: bookingId,
        user_id: userId,
        item_id: itemId,
        item_type: itemType, // 'room' or 'mess'
        start_date: startDate,
        end_date: endDate || null, // Optional
        note: note || null, // Optional message from student
        status: bookingStatus,
        payment_status: isMess ? 'paid' : 'unpaid', // Mess is instant so paid
        created_at: timestamp,
      },
    };

    // 5. Data la DynamoDB madhe save kara
    await docClient.send(new PutCommand(params));

    // 6. Success response pathva
    return {
      statusCode: 201, // Created
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ 
        message: isMess ? "Booking confirmed successfully!" : "Booking request sent successfully! Waiting for owner approval.", 
        bookingId: bookingId,
        status: bookingStatus
      }),
    };

  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error creating booking." }),
    };
  }
};