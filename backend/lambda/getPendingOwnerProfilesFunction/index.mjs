import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const USER_PROFILES_TABLE = process.env.USER_PROFILES_TABLE || "UserProfiles";
const USERS_TABLE = process.env.USERS_TABLE || "Users";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "GET,OPTIONS"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
      return {
        statusCode: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" }),
      };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Forbidden: Only admins can access this resource." }),
      };
    }

    const params = {
      TableName: USER_PROFILES_TABLE,
      FilterExpression: "#pt = :profileType AND (attribute_not_exists(#vs) OR #vs = :pendingStatus) AND attribute_exists(#st)",
      ExpressionAttributeNames: { 
        "#pt": "profileType",
        "#vs": "verificationStatus",
        "#st": "serviceType"
      },
      ExpressionAttributeValues: { 
        ":profileType": "completed",
        ":pendingStatus": "pending"
      }
    };

    const command = new ScanCommand(params);
    const response = await docClient.send(command);
    
    const profiles = response.Items || [];
    
    const enrichedProfiles = await Promise.all(profiles.map(async (profile) => {
      let email = null;
      let firstName = null;
      let lastName = null;
      let phone = null;
      let role = null;
      let createdAt = null;

      // Try to get from personal section first
      if (profile.personal) {
        email = profile.personal.email || null;
        firstName = profile.personal.firstName || null;
        lastName = profile.personal.lastName || null;
        phone = profile.personal.phone || null;
      }

      // Try to enrich from Users table
      try {
        const userParams = {
          TableName: USERS_TABLE,
          Key: { user_id: profile.user_id }
        };
        const userResult = await docClient.send(new GetCommand(userParams));
        const userData = userResult.Item || {};
        
        if (userData) {
          email = email || userData.email || null;
          firstName = firstName || userData.first_name || null;
          lastName = lastName || userData.last_name || null;
          phone = phone || userData.phone || null;
          role = userData.role || null;
          createdAt = userData.created_at || null;
        }
      } catch (err) {
        console.error("Error fetching user:", err);
      }

      return {
        ...profile,
        userInfo: {
          userId: profile.user_id,
          email,
          firstName,
          lastName,
          phone,
          role,
          createdAt
        }
      };
    }));

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(enrichedProfiles),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Error fetching pending owner profiles." }),
    };
  }
};