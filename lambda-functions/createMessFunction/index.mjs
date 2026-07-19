import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client, {
    marshallOptions: {
        removeUndefinedValues: true
    }
});

const USER_PROFILES_TABLE = process.env.USER_PROFILES_TABLE || "UserProfiles";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,POST"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
    return { statusCode: 204, headers: corsHeaders, body: '' };
  }

  try {
    const userClaims = event.requestContext.authorizer.claims;
    if (!userClaims['cognito:groups']?.includes('owner')) {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Error: User is not authorized." }),
      };
    }

    // Verify owner profile is approved by admin
    const profileParams = {
      TableName: USER_PROFILES_TABLE,
      Key: { user_id: userClaims.sub }
    };
    const profileResult = await docClient.send(new GetCommand(profileParams));
    const ownerProfile = profileResult.Item;

    if (!ownerProfile || ownerProfile.verificationStatus !== 'approved') {
      return {
        statusCode: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Error: Your owner profile must be verified by an admin before you can create listings." }),
      };
    }

    // ===== BADAL 1: Navin, detailed JSON structure la parse kara =====
    const { 
        name, description, address, location, 
        menu, pricing, 
        cover_photo_url, other_photos_urls 
    } = JSON.parse(event.body);
    
    // ===== BADAL 2: Navin validation logic =====
    // Tumhi he validation ajun strong karu shakta
    if (!name || !address || !location || !menu || !pricing || !cover_photo_url) {
      return {
        statusCode: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Error: Missing required fields. Please fill out all details." }),
      };
    }

    const messId = randomUUID();
    const timestamp = new Date().toISOString();

    const params = {
      TableName: process.env.MESS_TABLE || "Mess",
      Item: {
        mess_id: messId,
        owner_id: userClaims.sub,
        name,
        description: description || null,
        address,
        location: { lat: location.lat, lng: location.lng },
        cover_photo_url: cover_photo_url,
        other_photos_urls: other_photos_urls || [],
        
        // ===== BADAL 3: Navin fields na DynamoDB Item madhe save kara =====
        messType: menu.type, // messType la menu object madhun ghya
        menu,       // Purna menu object save kara (Nested object)
        pricing,    // Purna pricing object save kara (Nested object)
        
        availability: true,
        status: "pending",
        created_at: timestamp,
      },
    };

    await docClient.send(new PutCommand(params));

    return {
      statusCode: 201,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Mess service created successfully! It is now pending for approval.", messId }),
    };

  } catch (error) {
    console.error("Error creating mess:", error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "An error occurred while creating the mess service." }),
    };
  }
};