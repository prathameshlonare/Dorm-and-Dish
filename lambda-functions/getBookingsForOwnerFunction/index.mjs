import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Define CORS headers centrally
const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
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

        // 2. Find all rooms and mess for this owner
        const roomsParams = {
            TableName: process.env.ROOMS_TABLE || "Rooms",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };
        const messParams = {
            TableName: process.env.MESS_TABLE || "Mess",
            FilterExpression: "owner_id = :ownerId",
            ExpressionAttributeValues: { ":ownerId": ownerId }
        };

        const [roomsResponse, messResponse] = await Promise.all([
            docClient.send(new ScanCommand(roomsParams)),
            docClient.send(new ScanCommand(messParams))
        ]);

        const ownedRoomIds = roomsResponse.Items.map(item => item.room_id);
        const ownedMessIds = messResponse.Items.map(item => item.mess_id);

        // If owner has no listings, return empty array
        if (ownedRoomIds.length === 0 && ownedMessIds.length === 0) {
            return {
                statusCode: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify([])
            };
        }

        // 3. Build filter expression for bookings
        const allItemIds = [...ownedRoomIds, ...ownedMessIds];
        const roomFilter = ownedRoomIds.length > 0 
            ? `item_id IN (${ownedRoomIds.map((_, i) => `:id${i}`).join(", ")})` 
            : '';
        const messFilter = ownedMessIds.length > 0 
            ? `item_id IN (${ownedMessIds.map((_, i) => `:messId${i}`).join(", ")})` 
            : '';
        
        const filterExpression = ownedRoomIds.length > 0 && ownedMessIds.length > 0
            ? `(${roomFilter}) OR (${messFilter})`
            : ownedRoomIds.length > 0 ? roomFilter : messFilter;

        const expressionAttributeValues = {};
        ownedRoomIds.forEach((id, i) => { expressionAttributeValues[`:id${i}`] = id; });
        ownedMessIds.forEach((id, i) => { expressionAttributeValues[`:messId${i}`] = id; });

        // 4. Scan the Bookings table for all owner listings
        const bookingsParams = {
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            FilterExpression: filterExpression,
            ExpressionAttributeValues: expressionAttributeValues
        };

        const bookingsResponse = await docClient.send(new ScanCommand(bookingsParams));

        // 5. Enhance each booking with item details and student details
        const bookingsWithDetails = await Promise.all(
            bookingsResponse.Items.map(async (booking) => {
                const isRoom = booking.item_type === 'room';
                const tableName = isRoom ? 'Rooms' : 'Mess';
                const primaryKey = isRoom ? 'room_id' : 'mess_id';

                const { Item } = await docClient.send(new GetCommand({
                    TableName: tableName,
                    Key: { [primaryKey]: booking.item_id }
                }));

                // Get student details from UserProfiles table
                let studentName = 'Student';
                let studentPhone = '';
                let studentCollege = '';

                try {
                    const { Item: profile } = await docClient.send(new GetCommand({
                        TableName: process.env.USER_PROFILES_TABLE || "UserProfiles",
                        Key: { user_id: booking.user_id }
                    }));

                    if (profile?.personal) {
                        studentName = `${profile.personal.firstName || ''} ${profile.personal.lastName || ''}`.trim() || 'Student';
                        studentPhone = profile.personal.phone || profile.personal.whatsapp || '';
                        studentCollege = profile.personal.college || '';
                    }
                } catch (profileError) {
                    // Profile not found - use defaults
                }

                return {
                    ...booking,
                    itemName: isRoom ? (Item?.title || 'N/A') : (Item?.name || 'N/A'),
                    rent: isRoom ? Item?.rent : Item?.pricing?.monthlyTwoTime,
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
            body: JSON.stringify({ message: "An error occurred." })
        };
    }
};