import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { CognitoIdentityProviderClient, AdminGetUserCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);
const cognitoClient = new CognitoIdentityProviderClient({ region: "eu-north-1" });

const USER_POOL_ID = "eu-north-1_kel3wdfhy"; // Tumcha User Pool ID

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    // 1. Admin Check
    const userGroups = event.requestContext.authorizer.claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Forbidden" }),
      };
    }

    // 2. Get All Bookings
    const bookingsData = await docClient.send(new ScanCommand({ TableName: "Bookings" }));
    const bookings = bookingsData.Items;

    // 3. Enhance Bookings with Details (Parallel Processing)
    const enhancedBookings = await Promise.all(bookings.map(async (booking) => {
        try {
            // A. Get Item Details (Room/Mess)
            const tableName = booking.item_type === 'room' ? 'Rooms' : 'Mess';
            const primaryKey = booking.item_type === 'room' ? 'room_id' : 'mess_id';
            
            const itemData = await docClient.send(new GetCommand({
                TableName: tableName,
                Key: { [primaryKey]: booking.item_id }
            }));
            const item = itemData.Item || {};

            // B. Get Student Details (From Cognito)
            let studentName = "Unknown Student";
            try {
                const userResponse = await cognitoClient.send(new AdminGetUserCommand({
                    UserPoolId: USER_POOL_ID,
                    Username: booking.user_id
                }));
                // Try to find 'name', otherwise use 'email' or 'username'
                const nameAttr = userResponse.UserAttributes.find(attr => attr.Name === 'name');
                const emailAttr = userResponse.UserAttributes.find(attr => attr.Name === 'email');
                studentName = nameAttr ? nameAttr.Value : (emailAttr ? emailAttr.Value : booking.user_id);
            } catch (err) {
                console.warn(`Could not fetch user ${booking.user_id}:`, err);
            }

            // C. Return Combined Object
            return {
                ...booking,
                itemTitle: item.title || item.name || "Item Not Found",
                itemImage: item.cover_photo_url || null,
                studentName: studentName,
                itemAddress: item.address || ""
            };

        } catch (error) {
            console.error(`Error enhancing booking ${booking.booking_id}:`, error);
            return booking; // Error aala tari basic booking pathva
        }
    }));

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(enhancedBookings),
    };

  } catch (error) {
    console.error("Error fetching admin bookings:", error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: error.message }),
    };
  }
};