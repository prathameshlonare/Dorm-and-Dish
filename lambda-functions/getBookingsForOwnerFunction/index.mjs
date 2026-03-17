import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Define CORS headers centrally
const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
    // Handle preflight OPTIONS request for CORS
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({ message: 'CORS OK' })
        };
    }

    try {
        // 1. Get owner ID from Cognito token
        const ownerId = event.requestContext.authorizer.claims.sub;

        // 2. Find all listings (rooms and mess) for this owner using Scan
        // Note: In a large-scale application, a GSI on owner_id would be more efficient.
        const roomsParams = {
            TableName: "Rooms",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };
        const messParams = {
            TableName: "Mess",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };

        const [roomsResponse, messResponse] = await Promise.all([
            docClient.send(new ScanCommand(roomsParams)),
            docClient.send(new ScanCommand(messParams))
        ]);

        // 3. Create a list of all item IDs owned by this owner
        const ownedItemIds = [
            ...roomsResponse.Items.map(item => item.room_id),
            ...messResponse.Items.map(item => item.mess_id)
        ];

        // If the owner has no listings, return an empty array
        if (ownedItemIds.length === 0) {
            return {
                statusCode: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify([])
            };
        }

        // 4. Scan the Bookings table and filter for bookings related to these item IDs
        const bookingsParams = {
            TableName: "Bookings",
            FilterExpression: `item_id IN (${ownedItemIds.map((_, index) => `:id${index}`).join(", ")})`,
            ExpressionAttributeValues: ownedItemIds.reduce((acc, id, index) => {
                acc[`:id${index}`] = id;
                return acc;
            }, {})
        };

        const bookingsResponse = await docClient.send(new ScanCommand(bookingsParams));

        // 5. Enhance each booking with item details and student details
        const bookingsWithDetails = await Promise.all(
            bookingsResponse.Items.map(async (booking) => {
                let tableName = '';
                let primaryKey = '';

                if (booking.item_type === 'room') {
                    tableName = 'Rooms';
                    primaryKey = 'room_id';
                } else { // Assuming 'mess'
                    tableName = 'Mess';
                    primaryKey = 'mess_id';
                }

                const getItemParams = {
                    TableName: tableName,
                    Key: { [primaryKey]: booking.item_id }
                };

                const { Item } = await docClient.send(new GetCommand(getItemParams));

                // Get student details from UserProfiles table
                let studentName = 'Student';
                let studentPhone = '';
                let studentCollege = '';

                try {
                    const profileParams = {
                        TableName: "UserProfiles",
                        Key: { user_id: booking.user_id }
                    };
                    const { Item: profile } = await docClient.send(new GetCommand(profileParams));

                    if (profile?.personal) {
                        studentName = `${profile.personal.firstName || ''} ${profile.personal.lastName || ''}`.trim() || 'Student';
                        studentPhone = profile.personal.phone || profile.personal.whatsapp || '';
                        studentCollege = profile.personal.college || '';
                    }
                } catch (profileError) {
                    console.log(`Could not fetch profile for user ${booking.user_id}:`, profileError.message);
                }

                // Add item and student details to the booking object
                return {
                    ...booking,
                    itemName: Item?.title || Item?.name || 'N/A',
                    rent: booking.item_type === 'room' ? Item?.rent : Item?.pricing?.monthlyTwoTime,
                    studentName,
                    studentPhone,
                    studentCollege
                };
            })
        );

        // 6. Return the final, enhanced list of bookings
        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify(bookingsWithDetails),
        };

    } catch (error) {
        console.error("Error fetching bookings for owner:", error);
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred.", error: error.message })
        };
    }
};