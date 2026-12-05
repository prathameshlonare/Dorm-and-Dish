import { CognitoIdentityProviderClient, AdminDisableUserCommand, AdminEnableUserCommand, AdminDeleteUserCommand, AdminGetUserCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand, DeleteCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dynamoClient);

const USER_POOL_ID = process.env.USER_POOL_ID;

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
            const deleteCommand = new AdminDeleteUserCommand({
                UserPoolId: USER_POOL_ID,
                Username: username,
            });
            await cognitoClient.send(deleteCommand);
            successMessage = `User ${username} deleted from Cognito. All database records preserved.`;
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
            body: JSON.stringify({ message: "An error occurred." }) 
        };
    }
};