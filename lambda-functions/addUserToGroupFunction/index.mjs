import { CognitoIdentityProviderClient, AdminAddUserToGroupCommand } from "@aws-sdk/client-cognito-identity-provider";

const client = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION || "eu-north-1" });

export const handler = async (event) => {
    // Check kara ki user navin ahe ani confirm zala ahe
    if (event.triggerSource === "PostConfirmation_ConfirmSignUp") {
        
        const userPoolId = event.userPoolId;
        const userName = event.userName;
        const role = event.request.userAttributes['custom:role'];

        console.log("Adding user", userName, "with role", role, "to group.");

        // Fakt student ani owner roles sathi group madhe add kara
        if (role === 'student' || role === 'owner') {
            const command = new AdminAddUserToGroupCommand({
                UserPoolId: userPoolId,
                Username: userName,
                GroupName: role // Role che navach group che nav ahe
            });

            try {
                await client.send(command);
                console.log(`Successfully added user ${userName} to group ${role}.`);
            } catch (error) {
                console.error(`Error adding user to group:`, error);
                throw error;
            }
        }
    }

    // Cognito la event parat pathavne far avashyak ahe
    return event;
};