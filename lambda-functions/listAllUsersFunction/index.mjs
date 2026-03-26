import { CognitoIdentityProviderClient, ListUsersCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: "eu-north-1" });
const USER_POOL_ID = "eu-north-1_kel3wdfhy"; // Tumcha User Pool ID

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token"
};

export const handler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
        return { statusCode: 401, body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" }) };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
        return { statusCode: 403, body: JSON.stringify({ message: "Forbidden: Admin access required" }) };
    }

    const command = new ListUsersCommand({ UserPoolId: USER_POOL_ID });
    const response = await cognitoClient.send(command);

    const users = response.Users.map(user => {
        // ===== EXTRACT GIVEN_NAME AND FAMILY_NAME =====
        const givenName = user.Attributes.find(attr => attr.Name === 'given_name')?.Value || '';
        const familyName = user.Attributes.find(attr => attr.Name === 'family_name')?.Value || '';
        const fullName = givenName && familyName ? `${givenName} ${familyName}` : (givenName || familyName || 'N/A');
        
        // ===== BADAL ITHE AHE =====
        // Apan adhi 'Enabled' status check karu.
        const status = user.Enabled === false ? 'DISABLED' : user.UserStatus;

        return {
            username: user.Username,
            userId: user.Attributes.find(attr => attr.Name === 'sub').Value,
            email: user.Attributes.find(attr => attr.Name === 'email').Value,
            // ===== USE FULL NAME FROM GIVEN_NAME + FAMILY_NAME =====
            name: fullName,
            role: user.Attributes.find(attr => attr.Name === 'custom:role')?.Value || 'N/A',
            status: status, // Navin, correct status vapra
            createdDate: user.UserCreateDate
        };
    });

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(users),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error listing users.", error: error.message }),
    };
  }
};