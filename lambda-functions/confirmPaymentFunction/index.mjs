import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,POST"
};

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        return {
            statusCode: 204,
            headers: corsHeaders,
            body: ''
        };
    }

    try {
        const userClaims = event.requestContext.authorizer.claims;
        const userId = userClaims.sub;
        const { bookingId, paymentMethod, paymentId } = JSON.parse(event.body || '{}');

        if (!bookingId) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Missing bookingId in the request." })
            };
        }

        // Get booking details
        const getBookingParams = {
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            Key: { booking_id: bookingId }
        };
        const { Item: bookingItem } = await docClient.send(new GetCommand(getBookingParams));

        if (!bookingItem) {
            return {
                statusCode: 404,
                headers: corsHeaders,
                body: JSON.stringify({ message: "Booking not found." })
            };
        }

        // Security check: Only the student who made the booking can confirm payment
        if (bookingItem.user_id !== userId) {
            return {
                statusCode: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Forbidden: You can only confirm payment for your own bookings." })
            };
        }

        // Check if booking is in correct state (must be approved_by_owner)
        if (bookingItem.status !== 'approved_by_owner') {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Booking must be approved by owner before payment." })
            };
        }

        // Check if booking has expired
        if (bookingItem.expiryTime && new Date(bookingItem.expiryTime) < new Date()) {
            // Update booking status to expired
            const expireParams = {
                TableName: process.env.BOOKINGS_TABLE || "Bookings",
                Key: { booking_id: bookingId },
                UpdateExpression: "set #st = :expired",
                ExpressionAttributeNames: { "#st": "status" },
                ExpressionAttributeValues: { ":expired": "expired" }
            };
            await docClient.send(new UpdateCommand(expireParams));
            
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Booking has expired. Please contact the owner for a new request." })
            };
        }

        // Determine item table and key
        const itemTableName = bookingItem.item_type === 'room' ? (process.env.ROOMS_TABLE || 'Rooms') : (process.env.MESS_TABLE || 'Mess');
        const itemPrimaryKey = bookingItem.item_type === 'room' ? 'room_id' : 'mess_id';

        // Update booking status to confirmed and payment to paid
        const updateBookingParams = {
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            Key: { booking_id: bookingId },
            UpdateExpression: "set #st = :confirmed, payment_status = :paid, paid_at = :paidAt, payment_method = :pm, payment_id = :pid",
            ExpressionAttributeNames: { "#st": "status" },
            ExpressionAttributeValues: {
                ":confirmed": "confirmed",
                ":paid": "paid",
                ":paidAt": new Date().toISOString(),
                ":pm": paymentMethod || "card",
                ":pid": paymentId || `pay_${Date.now()}`
            },
            ReturnValues: "UPDATED_NEW"
        };

        await docClient.send(new UpdateCommand(updateBookingParams));

        // Update room/mess availability to false (booked)
        const updateItemParams = {
            TableName: itemTableName,
            Key: { [itemPrimaryKey]: bookingItem.item_id },
            UpdateExpression: "set availability = :false",
            ExpressionAttributeValues: { ":false": false },
            ReturnValues: "UPDATED_NEW"
        };

        await docClient.send(new UpdateCommand(updateItemParams));

        // Get the listing details for response
        const { Item: listingItem } = await docClient.send(new GetCommand({
            TableName: itemTableName,
            Key: { [itemPrimaryKey]: bookingItem.item_id }
        }));

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({
                message: "Payment successful! Your booking is now confirmed.",
                bookingId: bookingId,
                itemName: listingItem?.title || listingItem?.name,
                itemType: bookingItem.item_type
            })
        };

    } catch (error) {
        console.error("Error in confirmPayment:", error);
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred while processing payment." })
        };
    }
};
