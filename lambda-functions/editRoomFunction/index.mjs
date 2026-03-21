import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "PUT,OPTIONS"
};

export const handler = async (event) => {
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers: corsHeaders, body: '' };
    }

    try {
        const userClaims = event.requestContext.authorizer.claims;
        
        if (!userClaims['cognito:groups']?.includes('owner')) {
            return {
                statusCode: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: User is not authorized." }),
            };
        }
        
        const ownerId = userClaims.sub;
        const { room_id, ...updateData } = JSON.parse(event.body);

        if (!room_id) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Room ID is required." }),
            };
        }

        // Verify ownership
        const { Item: existingRoom } = await docClient.send(new GetCommand({
            TableName: "Rooms",
            Key: { room_id }
        }));

        if (!existingRoom) {
            return {
                statusCode: 404,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Room not found." }),
            };
        }

        if (existingRoom.owner_id !== ownerId) {
            return {
                statusCode: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: You are not the owner of this room." }),
            };
        }

        // Build update expression dynamically
        const updateExpressions = [];
        const expressionAttributeNames = {};
        const expressionAttributeValues = {};

        const allowedFields = [
            'title', 'rent', 'description', 'address', 'facilities', 
            'gender', 'roomType', 'bathroom', 'lightBillIncluded',
            'cover_photo_url', 'other_photos_urls'
        ];

        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                updateExpressions.push(`#${field} = :${field}`);
                expressionAttributeNames[`#${field}`] = field;
                expressionAttributeValues[`:${field}`] = updateData[field];
            }
        });

        // Handle location separately
        if (updateData.location) {
            updateExpressions.push(`#location = :location`);
            expressionAttributeNames['#location'] = 'location';
            expressionAttributeValues[':location'] = {
                lat: updateData.location.lat,
                lng: updateData.location.lng
            };
        }

        // Add updated timestamp
        updateExpressions.push(`#updated_at = :updated_at`);
        expressionAttributeNames['#updated_at'] = 'updated_at';
        expressionAttributeValues[':updated_at'] = new Date().toISOString();

        // Reset status to pending for re-approval if details changed
        if (existingRoom.status === 'approved') {
            updateExpressions.push(`#status = :status`);
            expressionAttributeNames['#status'] = 'status';
            expressionAttributeValues[':status'] = 'pending';
        }

        const params = {
            TableName: "Rooms",
            Key: { room_id },
            UpdateExpression: `SET ${updateExpressions.join(', ')}`,
            ExpressionAttributeNames: expressionAttributeNames,
            ExpressionAttributeValues: expressionAttributeValues,
            ReturnValues: "UPDATED_NEW"
        };

        await docClient.send(new UpdateCommand(params));

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ 
                message: "Room updated successfully!",
                roomId: room_id,
                reApprovalRequired: existingRoom.status === 'approved'
            }),
        };

    } catch (error) {
        console.error("Handler Error:", error);
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An internal server error occurred.", error: error.message }),
        };
    }
};
