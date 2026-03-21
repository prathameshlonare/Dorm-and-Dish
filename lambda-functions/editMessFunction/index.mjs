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
        const { mess_id, ...updateData } = JSON.parse(event.body);

        if (!mess_id) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Mess ID is required." }),
            };
        }

        // Verify ownership
        const { Item: existingMess } = await docClient.send(new GetCommand({
            TableName: "Mess",
            Key: { mess_id }
        }));

        if (!existingMess) {
            return {
                statusCode: 404,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Mess not found." }),
            };
        }

        if (existingMess.owner_id !== ownerId) {
            return {
                statusCode: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: You are not the owner of this mess." }),
            };
        }

        // Build update expression dynamically
        const updateExpressions = [];
        const expressionAttributeNames = {};
        const expressionAttributeValues = {};

        const allowedFields = [
            'name', 'description', 'address', 'location',
            'cover_photo_url', 'other_photos_urls'
        ];

        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                updateExpressions.push(`#${field} = :${field}`);
                expressionAttributeNames[`#${field}`] = field;
                expressionAttributeValues[`:${field}`] = updateData[field];
            }
        });

        // Handle menu object
        if (updateData.menu) {
            updateExpressions.push(`#menu = :menu`);
            expressionAttributeNames['#menu'] = 'menu';
            expressionAttributeValues[':menu'] = updateData.menu;
            
            // Also update messType from menu.type
            if (updateData.menu.type) {
                updateExpressions.push(`#messType = :messType`);
                expressionAttributeNames['#messType'] = 'messType';
                expressionAttributeValues[':messType'] = updateData.menu.type;
            }
        }

        // Handle pricing object
        if (updateData.pricing) {
            updateExpressions.push(`#pricing = :pricing`);
            expressionAttributeNames['#pricing'] = 'pricing';
            expressionAttributeValues[':pricing'] = updateData.pricing;
        }

        // Add updated timestamp
        updateExpressions.push(`#updated_at = :updated_at`);
        expressionAttributeNames['#updated_at'] = 'updated_at';
        expressionAttributeValues[':updated_at'] = new Date().toISOString();

        // Reset status to pending for re-approval if details changed
        if (existingMess.status === 'approved') {
            updateExpressions.push(`#status = :status`);
            expressionAttributeNames['#status'] = 'status';
            expressionAttributeValues[':status'] = 'pending';
        }

        const params = {
            TableName: "Mess",
            Key: { mess_id },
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
                message: "Mess updated successfully!",
                messId: mess_id,
                reApprovalRequired: existingMess.status === 'approved'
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
