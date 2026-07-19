import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { randomUUID } from "crypto";

const dynamoClient = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(dynamoClient, {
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
        
        // ===== BADAL 1: Sarva navin fields la request body madhun ghya =====
        const { 
            title, rent, description, address, facilities, location, 
            cover_photo_url, other_photos_urls,
            gender, roomType, bathroom, lightBillIncluded // Navin fields
        } = JSON.parse(event.body);

        // ===== BADAL 2: Validation la thode ajun strong banva =====
        // Basic validation - tumhi ajun detail madhe karu shakta
        if (!title || !rent || !location || !address || !cover_photo_url || !gender || !roomType || !bathroom || lightBillIncluded === undefined) {
            return {
                statusCode: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
                body: JSON.stringify({ message: "Error: Missing required fields. Please fill out all details." }),
            };
        }

        const params = {
            TableName: process.env.ROOMS_TABLE || "Rooms",
            Item: {
                room_id: randomUUID(),
                owner_id: userClaims.sub,
                title,
                rent: Number(rent),
                description: description || null,
                address,
                location: { lat: location.lat, lng: location.lng },
                cover_photo_url: cover_photo_url,
                other_photos_urls: other_photos_urls || [],
                
                // ===== BADAL 3: Navin fields na DynamoDB Item madhe save kara =====
                facilities: facilities || [],
                gender,       // e.g., 'boys'
                roomType,     // e.g., 'double'
                bathroom,     // e.g., 'attached'
                lightBillIncluded: lightBillIncluded, 
                
                availability: true,
                status: "pending",
                created_at: new Date().toISOString(),
            },
        };

        await docClient.send(new PutCommand(params));

        return {
            statusCode: 201,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "Room created successfully! It is now pending for approval.", roomId: params.Item.room_id }),
        };

    } catch (error) {
        console.error("Handler Error:", error);
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An internal server error occurred." }),
        };
    }
};