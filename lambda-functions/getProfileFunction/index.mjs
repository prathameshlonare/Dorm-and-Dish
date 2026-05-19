import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const TABLE_NAME = process.env.USER_PROFILES_TABLE || "UserProfiles";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    const userId = event.requestContext?.authorizer?.claims?.sub;
    
    console.log("SEARCHING FOR USER ID:", userId);

    if (!userId) {
      return { statusCode: 401, headers: corsHeaders, body: JSON.stringify({ message: "Unauthorized" }) };
    }

    // ===== FIX ITHE AHE (Key Name Change) =====
    const params = {
      TableName: TABLE_NAME,
      // Table chi Key 'user_id' ahe, mhanun ithe 'user_id' vapra
      KeyConditionExpression: "user_id = :uid", 
      ExpressionAttributeValues: {
        ":uid": userId
      }
    };

    const { Items } = await docClient.send(new QueryCommand(params));
    
    console.log("DYNAMODB RESPONSE:", JSON.stringify(Items));

    const Item = Items && Items.length > 0 ? Items[0] : null;

    if (!Item) {
      return {
        statusCode: 200,
        headers: corsHeaders,
        body: JSON.stringify({ profileExists: false })
      };
    }

    return {
      statusCode: 200,
      headers: corsHeaders,
      body: JSON.stringify({ ...Item, profileExists: true })
    };

  } catch (error) {
    console.error("Error fetching profile:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error fetching profile" })
    };
  }
};