import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand, ScanCommand, TransactWriteCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,PUT"
};

const EXPIRY_HOURS = 24;

async function rejectOtherBookingsForRoom(itemId, currentBookingId) {
    const scanParams = {
        TableName: process.env.BOOKINGS_TABLE || "Bookings",
        FilterExpression: "item_id = :itemId AND booking_id <> :currentBookingId AND (#st IN (:pending, :approvedByOwner))",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: {
            ":itemId": itemId,
            ":currentBookingId": currentBookingId,
            ":pending": "pending",
            ":approvedByOwner": "approved_by_owner"
        }
    };

    const response = await docClient.send(new ScanCommand(scanParams));
    
    if (response.Items && response.Items.length > 0) {
        for (const booking of response.Items) {
            const updateParams = {
        TableName: process.env.BOOKINGS_TABLE || "Bookings",
                Key: { booking_id: booking.booking_id },
                UpdateExpression: "set #st = :rejected, rejection_reason = :reason",
                ExpressionAttributeNames: { "#st": "status" },
                ExpressionAttributeValues: {
                    ":rejected": "rejected",
                    ":reason": "Owner selected another student for this booking"
                },
                ReturnValues: "UPDATED_NEW"
            };
            await docClient.send(new UpdateCommand(updateParams));
        }
    }
    return response.Items ? response.Items.length : 0;
}

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    // Handle CORS preflight request
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        return {
            statusCode: 204,
            headers: corsHeaders,
            body: ''
        };
    }

    try {
        // Step 1: Extract data from the request
        const userClaims = event.requestContext.authorizer.claims;
        const userId = userClaims.sub;
        const bookingId = event.pathParameters.bookingId;
        const { newStatus, reason } = JSON.parse(event.body || '{}');

        // Step 2: Validate the input
        if (!bookingId || !newStatus) {
            throw new Error("Missing bookingId or newStatus in the request.");
        }
        
        const validOwnerStatuses = ['approved_by_owner', 'rejected'];
        const validStudentStatuses = ['cancelled', 'confirmed'];
        
        if (!validOwnerStatuses.includes(newStatus) && !validStudentStatuses.includes(newStatus)) {
            throw new Error("Invalid status provided. Must be 'approved_by_owner', 'rejected', 'confirmed', or 'cancelled'.");
        }

        // Step 3: Get the booking details
        const getBookingParams = {
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            Key: { booking_id: bookingId }
        };
        const { Item: bookingItem } = await docClient.send(new GetCommand(getBookingParams));

        if (!bookingItem) {
            return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ message: "Booking not found." }) };
        }

        // Step 4: Security Check - Determine user role and verify permissions
        const isOwnerAction = validOwnerStatuses.includes(newStatus);
        const isStudentAction = validStudentStatuses.includes(newStatus);
        
        const itemTableName = bookingItem.item_type === 'room' ? (process.env.ROOMS_TABLE || 'Rooms') : (process.env.MESS_TABLE || 'Mess');
        const itemPrimaryKey = bookingItem.item_type === 'room' ? 'room_id' : 'mess_id';

        const getItemParams = {
            TableName: itemTableName,
            Key: { [itemPrimaryKey]: bookingItem.item_id }
        };
        const { Item: listingItem } = await docClient.send(new GetCommand(getItemParams));

        if (!listingItem) {
            return { statusCode: 404, headers: corsHeaders, body: JSON.stringify({ message: "Listing not found." }) };
        }

        // Owner can approve/reject their listings' bookings
        if (isOwnerAction) {
            if (listingItem.owner_id !== userId) {
                return { 
                    statusCode: 403, 
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    body: JSON.stringify({ message: "Forbidden: You are not the owner of this listing." }) 
                };
            }
        }
        
        // Student can only cancel/confirm their own bookings
        if (isStudentAction) {
            if (bookingItem.user_id !== userId) {
                return { 
                    statusCode: 403, 
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    body: JSON.stringify({ message: "Forbidden: You can only modify your own bookings." }) 
                };
            }
            
            // Check if booking has expired for confirmation
            if (newStatus === 'confirmed') {
                if (bookingItem.expiryTime && new Date(bookingItem.expiryTime) < new Date()) {
                    return { 
                        statusCode: 400, 
                        headers: { ...corsHeaders, "Content-Type": "application/json" },
                        body: JSON.stringify({ message: "Booking has expired. Please contact the owner for a new request." }) 
                    };
                }
            }
        }

        // Step 5: Build update expression based on status
        let updateExpression = "set #st = :s";
        let expressionAttributeValues = { ":s": newStatus };
        
        // If owner approves, set expiry time and reject other bookings
        if (newStatus === 'approved_by_owner') {
            const expiryTime = new Date(Date.now() + EXPIRY_HOURS * 60 * 60 * 1000).toISOString();
            updateExpression += ", expiryTime = :expiry";
            expressionAttributeValues[":expiry"] = expiryTime;
            
            // Reject other pending/approved bookings for this room
            const rejectedCount = await rejectOtherBookingsForRoom(bookingItem.item_id, bookingId);
            console.log(`Rejected ${rejectedCount} other bookings for the same room`);
        }
        
        // If student confirms payment (status: confirmed), atomically mark paid and lock room availability
        if (newStatus === 'confirmed') {
            if (bookingItem.status !== 'approved_by_owner') {
                return {
                    statusCode: 400,
                    headers: { ...corsHeaders, "Content-Type": "application/json" },
                    body: JSON.stringify({ message: "Booking must be approved by owner before confirmation." })
                };
            }

            const transactItems = [
                {
                    Update: {
                        TableName: process.env.BOOKINGS_TABLE || "Bookings",
                        Key: { booking_id: bookingId },
                        UpdateExpression: "set #st = :s, payment_status = :paid, paid_at = :paidAt",
                        ConditionExpression: "#st = :approved",
                        ExpressionAttributeNames: { "#st": "status" },
                        ExpressionAttributeValues: {
                            ":s": "confirmed",
                            ":approved": "approved_by_owner",
                            ":paid": "paid",
                            ":paidAt": new Date().toISOString()
                        }
                    }
                }
            ];

            // Only mark room as unavailable (not mess - mess can have unlimited subscribers)
            if (bookingItem.item_type === 'room') {
                transactItems.push({
                    Update: {
                        TableName: process.env.ROOMS_TABLE || "Rooms",
                        Key: { room_id: bookingItem.item_id },
                        UpdateExpression: "set availability = :false",
                        ConditionExpression: "availability = :true OR attribute_not_exists(availability)",
                        ExpressionAttributeValues: { ":false": false, ":true": true }
                    }
                });
            }

            await docClient.send(new TransactWriteCommand({ TransactItems: transactItems }));
        } else {
            // Add rejection reason if provided
            if (newStatus === 'rejected' && reason) {
                updateExpression += ", rejection_reason = :reason";
                expressionAttributeValues[":reason"] = reason;
            }
            
            // Add cancellation reason if provided
            if (newStatus === 'cancelled' && reason) {
                updateExpression += ", cancellation_reason = :reason";
                expressionAttributeValues[":reason"] = reason;
            }

            // Step 6: Update the booking status
            const updateParams = {
                TableName: process.env.BOOKINGS_TABLE || "Bookings",
                Key: { booking_id: bookingId },
                UpdateExpression: updateExpression,
                ExpressionAttributeNames: { "#st": "status" },
                ExpressionAttributeValues: expressionAttributeValues,
                ReturnValues: "UPDATED_NEW",
            };

            await docClient.send(new UpdateCommand(updateParams));
        }

        // Step 7: Return success response
        const responseMessage = newStatus === 'approved_by_owner' 
            ? `Booking approved! Student has ${EXPIRY_HOURS} hours to complete payment.`
            : `Booking status successfully updated to ${newStatus}`;

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: responseMessage }),
        };

    } catch (error) {
        if (error.name === 'TransactionCanceledException') {
            return {
                statusCode: 409,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Booking or room is no longer available for confirmation." })
            };
        }
        console.error("Error:", error);
        return { 
            statusCode: 500, 
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred while updating the booking." }) 
        };
    }
};