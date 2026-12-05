import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify({ message: 'CORS OK' }) };
  }

  try {
    const pathParts = (event.path || '').split('/').filter(Boolean);
    if (pathParts.length !== 2) throw new Error("Invalid URL path.");

    const itemTypeFromUrl = pathParts[0];
    const itemId = pathParts[1];

    let tableName = '';
    let primaryKey = '';

    if (itemTypeFromUrl === 'rooms') {
      tableName = process.env.ROOMS_TABLE || 'Rooms';
      primaryKey = 'room_id';
    } else if (itemTypeFromUrl === 'mess') {
      tableName = process.env.MESS_TABLE || 'Mess';
      primaryKey = 'mess_id';
    } else {
      return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ message: "Invalid item type." }) };
    }

    // Get room/mess from DynamoDB
    const params = { TableName: tableName, Key: { [primaryKey]: itemId } };
    const { Item } = await docClient.send(new GetCommand(params));

    if (!Item) {
      return { 
        statusCode: 404, 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "Item not found" }) 
      };
    }

    // Fetch owner details from BOTH Users table and UserProfiles table
    let ownerName = 'N/A';
    let ownerEmail = 'N/A';
    let ownerPhone = 'N/A';
    let ownerWhatsapp = 'N/A';
    let ownerAddress = 'N/A';

    if (Item.owner_id) {
      try {
        // 1. Get basic info from Users table
        const usersParams = {
          TableName: process.env.USERS_TABLE || 'Users',
          Key: { user_id: Item.owner_id }
        };
        const usersResult = await docClient.send(new GetCommand(usersParams));
        
        // 2. Get detailed info from UserProfiles table
        const profilesParams = {
          TableName: process.env.USER_PROFILES_TABLE || 'UserProfiles',
          Key: { user_id: Item.owner_id }
        };
        const profilesResult = await docClient.send(new GetCommand(profilesParams));
        
        // Combine data from both tables
        const userData = usersResult.Item || {};
        const profileData = profilesResult.Item || {};
        const personalData = profileData.personal || {};
        
        // Priority: Profile data > Users table data
        ownerName = personalData.firstName && personalData.lastName 
          ? `${personalData.firstName} ${personalData.lastName}`.trim()
          : (userData.first_name && userData.last_name 
            ? `${userData.first_name} ${userData.last_name}`.trim()
            : (personalData.firstName || userData.first_name || 'N/A'));
        
        ownerEmail = personalData.email || userData.email || 'N/A';
        ownerPhone = personalData.phone || userData.phone || 'N/A';
        ownerWhatsapp = personalData.whatsapp || 'N/A';
        ownerAddress = personalData.address || userData.address || 'N/A';
        
      } catch (userError) {
        console.error("Error fetching owner details:", userError);
      }
    }

    // Add owner details to the response
    const responseItem = {
      ...Item,
      ownerName,
      ownerEmail,
      ownerPhone,
      ownerWhatsapp,
      ownerAddress
    };

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(responseItem),
    };

  } catch (error) {
    console.error("Error:", error);
    return { 
        statusCode: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        body: JSON.stringify({ message: error.message }) 
    };
  }
};
