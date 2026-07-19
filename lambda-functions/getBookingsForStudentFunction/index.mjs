import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Define CORS headers centrally for consistency and easy management
const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*", // For development. In production, restrict this to your domain.
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,GET" // This endpoint only needs to handle GET and preflight OPTIONS
};

const isExpired = (expiryTime) => {
    if (!expiryTime) return false;
    return new Date(expiryTime) < new Date();
};

const expireBooking = async (bookingId) => {
    try {
        await docClient.send(new UpdateCommand({
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            Key: { booking_id: bookingId },
            UpdateExpression: "SET #status = :status",
            ExpressionAttributeNames: { "#status": "status" },
            ExpressionAttributeValues: { ":status": "expired" }
        }));
        return true;
    } catch (error) {
        return false;
    }
};

export const handler = async (event) => {
    // Handle the CORS preflight OPTIONS request immediately
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        return {
            statusCode: 204, // 204 No Content is standard for successful preflight
            headers: corsHeaders,
            body: '' // The body must be empty for a 204 response
        };
    }

    try {
        // Step 1: Get the student's unique user ID from the Cognito token
        if (!event.requestContext.authorizer?.claims?.sub) {
            throw new Error("User ID not found in token claims.");
        }
        const userId = event.requestContext.authorizer.claims.sub;

        // Step 2: Scan the Bookings table to find all bookings made by this user.
        const scanParams = {
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            FilterExpression: "user_id = :userId",
            ExpressionAttributeValues: { ":userId": userId }
        };

        const { Items: bookings } = await docClient.send(new ScanCommand(scanParams));

        // Auto-expire bookings that have passed their expiry time
        const expirePromises = bookings
            .filter(b => b.status === 'approved_by_owner' && isExpired(b.expiryTime))
            .map(b => expireBooking(b.booking_id));
        await Promise.all(expirePromises);

        // Update local bookings array with expired status
        bookings.forEach(b => {
            if (b.status === 'approved_by_owner' && isExpired(b.expiryTime)) {
                b.status = 'expired';
            }
        });

        // If the user has no bookings, return an empty array immediately.
        if (!bookings || bookings.length === 0) {
            return {
                statusCode: 200,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify([]),
            };
        }

        // Step 3: For each booking, fetch the name/title of the item that was booked.
        const bookingsWithDetails = await Promise.all(
            bookings.map(async (booking) => {
                // Defensive check to prevent errors if booking data is malformed
                if (!booking || !booking.item_type || !booking.item_id) {
                    return {
                        ...booking,
                        itemName: 'Invalid Booking Data',
                        roomType: 'N/A',
                        gender: 'N/A',
                        messType: 'N/A',
                        note: '',
                        expiryTime: null
                    };
                }

                const itemTableName = booking.item_type === 'room' ? (process.env.ROOMS_TABLE || 'Rooms') : (process.env.MESS_TABLE || 'Mess');
                const itemKey = booking.item_type === 'room' ? 'room_id' : 'mess_id';
                const getItemParams = { TableName: itemTableName, Key: { [itemKey]: booking.item_id } };

                let itemName = 'Listing No Longer Available';
                let roomType = 'N/A';
                let gender = 'N/A';
                let messType = 'N/A';
                let isAvailable = false;

                try {
                    const { Item } = await docClient.send(new GetCommand(getItemParams));
                    
                    // Check if listing exists and its availability status
                    if (Item) {
                        isAvailable = Item.availability !== false && Item.availability !== 'false';
                        itemName = Item?.title || Item?.name || 'Listing No Longer Available';
                    }

                    let rent = null;
                    
                    // Extract room-specific or mess-specific fields
                    if (booking.item_type === 'room') {
                        roomType = Item?.roomType || 'N/A';
                        gender = Item?.gender || 'Any';
                        rent = Item?.rent || null;
                    } else if (booking.item_type === 'mess') {
                        messType = Item?.messType || 'N/A';
                        rent = Item?.pricing?.monthlyTwoTime || Item?.pricing?.monthlyTiffin || null;
                    }

                    // Mess bookings don't have expiry - they're instant confirmations
                    const isMess = booking.item_type === 'mess';
                    const bookingExpiryTime = isMess ? null : (booking.expiryTime || null);

                    return {
                        ...booking,
                        itemName,
                        itemType: booking.item_type,
                        roomType,
                        gender,
                        messType,
                        rent,
                        note: booking.note || '',
                        expiryTime: bookingExpiryTime,
                        paymentStatus: booking.payment_status || 'unpaid',
                        listingAvailable: isAvailable
                    };
                } catch (getItemError) {
                    // Mess bookings don't have expiry
                    const isMess = booking.item_type === 'mess';
                    return {
                        ...booking,
                        itemName: 'Details Unavailable',
                        itemType: booking.item_type,
                        roomType: 'N/A',
                        gender: 'N/A',
                        messType: 'N/A',
                        rent: null,
                        note: booking.note || '',
                        expiryTime: isMess ? null : (booking.expiryTime || null),
                        paymentStatus: booking.payment_status || 'unpaid',
                        listingAvailable: false
                    };
                }
            })
        );

        // Step 4: Return the enriched list of bookings
        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify(bookingsWithDetails),
        };

    } catch (error) {
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred while fetching your bookings." })
        };
    }
};