import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import { CognitoIdentityProviderClient, AdminAddUserToGroupCommand } from "@aws-sdk/client-cognito-identity-provider";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient, {
    marshallOptions: { removeUndefinedValues: true },
});
const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION || "eu-north-1" });
const tableName = process.env.USERS_TABLE || "Users";

export const handler = async (event) => {
  console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

  if (event.triggerSource !== "PostConfirmation_ConfirmSignUp") {
    console.log("Trigger is not PostConfirmation, skipping.");
    return event;
  }

  const { sub, email, given_name, family_name } = event.request.userAttributes;
  const role = event.request.userAttributes['custom:role'];
  const userPoolId = event.userPoolId;
  const userName = event.userName;

  // 1. Save user to DynamoDB
  try {
    const params = {
      TableName: tableName,
      Item: {
        user_id: sub,
        first_name: given_name,
        last_name: family_name,
        email: email,
        role: role,
        created_at: new Date().toISOString(),
        college_name: null,
        phone: null,
      },
    };
    await docClient.send(new PutCommand(params));
    console.log(`SUCCESS: User data for ${sub} saved to ${tableName}`);
  } catch (error) {
    console.error(`ERROR: Could not save user data to DynamoDB. Error: ${error}`);
  }

  // 2. Add user to Cognito group (owner or student)
  if (role === 'student' || role === 'owner') {
    try {
      const command = new AdminAddUserToGroupCommand({
        UserPoolId: userPoolId,
        Username: userName,
        GroupName: role,
      });
      await cognitoClient.send(command);
      console.log(`SUCCESS: Added user ${userName} to group ${role}`);
    } catch (error) {
      console.error(`ERROR: Could not add user to group. Error: ${error}`);
    }
  }

  return event;
};
