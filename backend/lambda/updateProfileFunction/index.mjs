import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { CognitoIdentityProviderClient, AdminUpdateUserAttributesCommand } from "@aws-sdk/client-cognito-identity-provider";

const dbClient = new DynamoDBClient({ region: process.env.AWS_REGION });
// removeUndefinedValues option theva, to error prevent karto
const docClient = DynamoDBDocumentClient.from(dbClient, {
    marshallOptions: { removeUndefinedValues: true },
});
const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET,PUT,POST"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    const USER_PROFILES_TABLE = process.env.TABLE_NAME || "UserProfiles"; 
    const USERS_TABLE = process.env.USERS_TABLE || "Users";
    const USER_POOL_ID = process.env.USER_POOL_ID;

    const claims = event.requestContext?.authorizer?.claims;
    const userId = claims?.sub;
    const username = claims?.['cognito:username'] || userId;

    if (!userId) {
      return { statusCode: 401, headers: corsHeaders, body: JSON.stringify({ message: "Unauthorized" }) };
    }

    // 1. Parse Body
    let bodyData;
    try {
        bodyData = typeof event.body === 'string' ? JSON.parse(event.body) : event.body || {};
    } catch (error) {
        console.error("Error parsing JSON body:", error);
        bodyData = {}; 
    }

    const { profileType, status, personal, room, mess, identity, payment, documents, serviceType, ...otherData } = bodyData;
    const finalProfileType = profileType || status || 'draft';

    // Role validation: only owners can update mess/room data
    const userGroups = claims['cognito:groups'] || [];
    if ((mess || room) && !userGroups.includes('owner')) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Forbidden: Only owners can update mess or room data." })
      };
    }

    // 2. Get existing profile first
    const getParams = {
      TableName: USER_PROFILES_TABLE,
      Key: { user_id: userId }
    };
    
    const existingProfileResult = await docClient.send(new GetCommand(getParams));
    const existingProfile = existingProfileResult.Item || {};

    // 3. Prepare updated profile item
    const profileItem = {
        user_id: userId,          
        profileType: finalProfileType, 
        // Reset verification to pending when owner resubmits a completed profile (covers rejected → pending)
        verificationStatus: finalProfileType === 'completed' ? 'pending' : existingProfile.verificationStatus,
        // Clear rejection notes on resubmission
        ...(finalProfileType === 'completed' ? {} : existingProfile.verificationNotes ? { verificationNotes: existingProfile.verificationNotes } : {}),
        updatedAt: new Date().toISOString()
    };

    // Add all provided data (overwrite existing)
    if (personal) profileItem.personal = personal;
    if (room) profileItem.room = room;
    if (mess) profileItem.mess = mess;
    if (identity) profileItem.identity = identity;
    if (documents) profileItem.documents = documents;
    if (payment) profileItem.payment = payment;
    if (serviceType) profileItem.serviceType = serviceType;
    profileItem.personal = { ...profileItem.personal, ...otherData.personal };

    const profileParams = {
      TableName: USER_PROFILES_TABLE,
      Item: profileItem
    };

    await docClient.send(new PutCommand(profileParams));

    // 4. Sync to Users table - Update user details from personal data
    if (personal && finalProfileType === 'completed') {
      try {
        // Get existing user data
        const existingUserParams = {
          TableName: USERS_TABLE,
          Key: { user_id: userId }
        };
        const existingUser = await docClient.send(new GetCommand(existingUserParams));
        
        // Prepare updated user data
        const userItem = {
          user_id: userId,
          email: personal.email || claims?.email || '',
          first_name: personal.firstName || existingUser.Item?.first_name || '',
          last_name: personal.lastName || existingUser.Item?.last_name || '',
          phone: personal.phone || null,
          role: claims?.['custom:role'] || existingUser.Item?.role || 'student',
          updated_at: new Date().toISOString()
        };

        // Only add fields that have values
        if (!userItem.phone) delete userItem.phone;

        const userParams = {
          TableName: USERS_TABLE,
          Item: userItem
        };

        await docClient.send(new PutCommand(userParams));
        console.log("✅ User data synced to Users table");
      } catch (userSyncError) {
        console.error("❌ User sync failed:", userSyncError);
        // Continue even if user sync fails
      }
    }

    // 5. Update Cognito
    if (finalProfileType === 'completed') {
      const userRole = claims?.['cognito:groups']?.includes?.('owner') || claims?.['custom:role']?.toLowerCase?.() === 'owner';
      
      if (userRole) {
        const cognitoParams = {
          UserPoolId: USER_POOL_ID,
          Username: username,
          UserAttributes: [
            { Name: "custom:is_profile_complete", Value: "true" }
          ]
        };

        try {
          await cognitoClient.send(new AdminUpdateUserAttributesCommand(cognitoParams));
        } catch (cognitoError) {
          console.error("❌ Cognito update failed:", cognitoError);
        }
      }
    }

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ 
        success: true, 
        message: "Profile updated successfully!",
        profile: profileItem
      })
    };

  } catch (error) {
    console.error("❌ Error updating profile:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ 
        message: "Error updating profile" 
      })
    };
  }
};