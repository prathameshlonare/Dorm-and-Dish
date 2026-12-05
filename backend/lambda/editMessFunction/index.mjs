import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, UpdateCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
        removeUndefinedValues: true
    }
});

const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "PUT,OPTIONS"
};

export const handler = async (event) => {
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers: corsHeaders, body: '' };
    }

    try {
        const requestContext = event.requestContext || {};
        const authorizer = requestContext.authorizer || {};
        let claims = authorizer.claims || authorizer;
        
        if (authorizer.lambda) {
            claims = authorizer.lambda.claims || authorizer.lambda;
        }
        
        const userGroups = claims['cognito:groups'];
        const hasOwnerGroup = Array.isArray(userGroups) 
            ? userGroups.includes('owner')
            : userGroups === 'owner';
            
        if (!hasOwnerGroup) {
            return {
                statusCode: 403,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: User is not authorized." }),
            };
        }
        
        const ownerId = claims.sub;
        
        if (!ownerId) {
            return {
                statusCode: 401,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: User ID not found in token." }),
            };
        }
        
        if (!event.body) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Request body is empty." }),
            };
        }
        
        const parsedBody = JSON.parse(event.body);
        const { mess_id, ...updateData } = parsedBody;

        if (!mess_id) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Mess ID is required." }),
            };
        }

        const { Item: existingMess } = await docClient.send(new GetCommand({
            TableName: process.env.MESS_TABLE || "Mess",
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

        const updateExpressions = [];
        const expressionAttributeNames = {};
        const expressionAttributeValues = {};

        const allowedFields = [
            'name', 'description', 'address', 'location',
            'cover_photo_url', 'other_photos_urls'
        ];

        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                if (field === 'location' && updateData.location) {
                    updateExpressions.push(`#${field} = :${field}`);
                    expressionAttributeNames[`#${field}`] = 'location';
                    expressionAttributeValues[`:${field}`] = {
                        lat: updateData.location.lat,
                        lng: updateData.location.lng
                    };
                } else {
                    updateExpressions.push(`#${field} = :${field}`);
                    expressionAttributeNames[`#${field}`] = field;
                    expressionAttributeValues[`:${field}`] = updateData[field];
                }
            }
        });

        if (updateData.menu) {
            updateExpressions.push(`#menu = :menu`);
            expressionAttributeNames['#menu'] = 'menu';
            expressionAttributeValues[':menu'] = updateData.menu;
            
            if (updateData.menu.type) {
                updateExpressions.push(`#messType = :messType`);
                expressionAttributeNames['#messType'] = 'messType';
                expressionAttributeValues[':messType'] = updateData.menu.type;
            }
        }

        if (updateData.pricing) {
            updateExpressions.push(`#pricing = :pricing`);
            expressionAttributeNames['#pricing'] = 'pricing';
            expressionAttributeValues[':pricing'] = updateData.pricing;
        }

        updateExpressions.push(`#updated_at = :updated_at`);
        expressionAttributeNames['#updated_at'] = 'updated_at';
        expressionAttributeValues[':updated_at'] = new Date().toISOString();

        if (existingMess.status === 'approved') {
            updateExpressions.push(`#status = :status`);
            expressionAttributeNames['#status'] = 'status';
            expressionAttributeValues[':status'] = 'pending';
        }

        const params = {
            TableName: process.env.MESS_TABLE || "Mess",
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
            body: JSON.stringify({ message: "An internal server error occurred." }),
        };
    }
};
