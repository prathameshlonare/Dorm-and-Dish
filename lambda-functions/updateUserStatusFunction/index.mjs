import { CognitoIdentityProviderClient, AdminDisableUserCommand, AdminEnableUserCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: "eu-north-1" });
const USER_POOL_ID = "eu-north-1_kel3wdfhy"; // Tumcha User Pool ID

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "PUT,OPTIONS"
};

export const handler = async (event) => {
    // Handle CORS
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 204, headers: corsHeaders, body: '' };
    }

    try {
        // Step 1: Security check - Fakt admin ch he karu shakto
        const userGroups = event.requestContext.authorizer.claims['cognito:groups'] || [];
        if (!userGroups.includes('admin')) {
            return { statusCode: 403, body: JSON.stringify({ message: "Forbidden: Only admins can perform this action." }) };
        }

        // Step 2: Request madhun data ghya
        const username = event.pathParameters.username; // URL madhun username ghya
        const { action } = JSON.parse(event.body); // Body madhun 'action' ghya ('suspend' kiva 'activate')

        // Step 3: Validation
        if (!username || !action) {
            throw new Error("Username and action are required.");
        }
        if (action !== 'suspend' && action !== 'activate') {
            throw new Error("Invalid action. Must be 'suspend' or 'activate'.");
        }

        // Step 4: Cognito command tayar kara
        const params = {
            UserPoolId: USER_POOL_ID,
            Username: username,
        };

        let command;
        let successMessage = '';

        if (action === 'suspend') {
            command = new AdminDisableUserCommand(params);
            successMessage = `User ${username} has been successfully suspended.`;
        } else { // action === 'activate'
            command = new AdminEnableUserCommand(params);
            successMessage = `User ${username} has been successfully activated.`;
        }
        
        // Step 5: Cognito la command pathva
        await cognitoClient.send(command);

        // Step 6: Success response pathva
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