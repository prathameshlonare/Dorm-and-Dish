import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";

// Tumcha AWS region ithe set kara, nahitar to environment variable madhun gheila
const client = new DynamoDBClient({ region: "eu-north-1" }); 
const docClient = DynamoDBDocumentClient.from(client);
const tableName = "Users"; // Tumchya DynamoDB table che nav

export const handler = async (event) => {
  // Debugging sathi Cognito kadun alela event log kara
  console.log("Received event:", JSON.stringify(event, null, 2));

  // Fakt user confirm jhalyavarch ha code chalva
  if (event.triggerSource !== "PostConfirmation_ConfirmSignUp") {
    console.log("Trigger is not PostConfirmation, skipping DynamoDB logic.");
    return event;
  }

  // Event madhun user chi mahiti (attributes) baher kadha
  // 'given_name' mhanje First Name aani 'family_name' mhanje Last Name
  const { sub, email, given_name, family_name } = event.request.userAttributes;
  
  // Custom attribute 'role' asa kadhava lagto
  const role = event.request.userAttributes['custom:role'];

  // DynamoDB madhe save karanyasathi item tayar kara
  const params = {
    TableName: tableName,
    Item: {
      user_id: sub,           // Cognito cha unique ID (Primary Key)
      first_name: given_name, // Sign-up form madhil First Name
      last_name: family_name,  // Sign-up form madhil Last Name
      email: email,
      role: role,
      created_at: new Date().toISOString(), // Account banvnyachi vel
      college_name: null,     // He nantar profile madhe update hoil
      phone: null,            // He nantar profile madhe update hoil
    },
  };

  try {
    // Tayar kelela item DynamoDB madhe pathva
    await docClient.send(new PutCommand(params));
    console.log(`SUCCESS: User data for ${sub} saved to ${tableName}`);
  } catch (error) {
    console.error(`ERROR: Could not save user data to DynamoDB. Error: ${error}`);
    // Error ala tari Cognito la process thambvayla sangu naka
  }

  // Shevti event object Cognito la parat pathva
  return event;
};