import { CognitoIdentityProviderClient, AdminDisableUserCommand, AdminEnableUserCommand, AdminDeleteUserCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const cognitoClient = new CognitoIdentityProviderClient({ region: "eu-north-1" });
const dynamoClient = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const USER_POOL_ID = "eu-north-1_kel3wdfhy";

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
        const userGroups = event.requestContext.authorizer.claims['cognito:groups'] || [];
        if (!userGroups.includes('admin')) {
            return { statusCode: 403, body: JSON.stringify({ message: "Forbidden: Only admins can perform this action." }) };
        }

        const username = event.pathParameters.username;
        const { action } = JSON.parse(event.body);

        if (!username || !action) {
            throw new Error("Username and action are required.");
        }
        if (action !== 'suspend' && action !== 'activate' && action !== 'delete') {
            throw new Error("Invalid action. Must be 'suspend', 'activate', or 'delete'.");
        }

        let successMessage = '';

        if (action === 'suspend') {
            const command = new AdminDisableUserCommand({
                UserPoolId: USER_POOL_ID,
                Username: username,
            });
            await cognitoClient.send(command);
            successMessage = `User ${username} has been suspended.`;
        } 
        else if (action === 'activate') {
            const command = new AdminEnableUserCommand({
                UserPoolId: USER_POOL_ID,
                Username: username,
            });
            await cognitoClient.send(command);
            successMessage = `User ${username} has been activated.`;
        } 
        else if (action === 'delete') {
            // Mark all owner's Rooms as unavailable
            const roomsScan = await docClient.send(new ScanCommand({
                TableName: "Rooms",
                FilterExpression: "owner_id = :ownerId",
                ExpressionAttributeValues: { ":ownerId": username }
            }));
            
            if (roomsScan.Items && roomsScan.Items.length > 0) {
                for (const room of roomsScan.Items) {
                    await docClient.send(new UpdateCommand({
                        TableName: "Rooms",
                        Key: { room_id: room.room_id },
                        UpdateExpression: "SET availability = :availability, #status = :status",
                        ExpressionAttributeNames: { "#status": "status" },
                        ExpressionAttributeValues: {
                            ":availability": false,
                            ":status": "unavailable"
                        }
                    }));
                }
            }

            // Mark all owner's Mess as unavailable
            const messScan = await docClient.send(new ScanCommand({
                TableName: "Mess",
                FilterExpression: "owner_id = :ownerId",
                ExpressionAttributeValues: { ":ownerId": username }
            }));
            
            if (messScan.Items && messScan.Items.length > 0) {
                for (const mess of messScan.Items) {
                    await docClient.send(new UpdateCommand({
                        TableName: "Mess",
                        Key: { mess_id: mess.mess_id },
                        UpdateExpression: "SET availability = :availability, #status = :status",
                        ExpressionAttributeNames: { "#status": "status" },
                        ExpressionAttributeValues: {
                            ":availability": false,
                            ":status": "unavailable"
                        }
                    }));
                }
            }

            // Delete user from Cognito
            const deleteCommand = new AdminDeleteUserCommand({
                UserPoolId: USER_POOL_ID,
                Username: username,
            });
            await cognitoClient.send(deleteCommand);
            
            successMessage = `User ${username} deleted. ${roomsScan.Items?.length || 0} rooms and ${messScan.Items?.length || 0} mess listings marked unavailable.`;
        }

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: successMessage }),
        };

    } catch (error) {
        console.error("Error:", error);
        return { 
            statusCode: 500, 
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred.", error: error.message }) 
        };
    }
};
