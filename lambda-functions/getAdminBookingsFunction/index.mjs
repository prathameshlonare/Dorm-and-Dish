import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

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
    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
      return { statusCode: 401, headers: corsHeaders, body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" }) };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return { statusCode: 403, headers: corsHeaders, body: JSON.stringify({ message: "Forbidden: Admin access required" }) };
    }

    // Get all bookings
    const bookingsData = await docClient.send(new ScanCommand({ TableName: process.env.BOOKINGS_TABLE || "Bookings" }));
    const bookings = bookingsData.Items || [];

    if (bookings.length === 0) {
      return { statusCode: 200, headers: corsHeaders, body: JSON.stringify([]) };
    }

    // Separate room and mess bookings
    const roomBookings = bookings.filter(b => b.item_type === 'room');
    const messBookings = bookings.filter(b => b.item_type === 'mess');

    // Batch get rooms
    let roomsMap = {};
    if (roomBookings.length > 0) {
      const roomKeys = roomBookings.map(b => ({ room_id: b.item_id }));
      const roomResponse = await docClient.send(new ScanCommand({ 
        TableName: process.env.ROOMS_TABLE || "Rooms",
        FilterExpression: `room_id IN (${roomKeys.map((_, i) => `:id${i}`).join(', ')})`,
        ExpressionAttributeValues: roomKeys.reduce((acc, k, i) => ({ ...acc, [`:id${i}`]: k.room_id }), {})
      }));
      roomResponse.Items?.forEach(room => { roomsMap[room.room_id] = room; });
    }

    // Batch get mess
    let messMap = {};
    if (messBookings.length > 0) {
      const messKeys = messBookings.map(b => ({ mess_id: b.item_id }));
      const messResponse = await docClient.send(new ScanCommand({
        TableName: process.env.MESS_TABLE || "Mess",
        FilterExpression: `mess_id IN (${messKeys.map((_, i) => `:id${i}`).join(', ')})`,
        ExpressionAttributeValues: messKeys.reduce((acc, k, i) => ({ ...acc, [`:id${i}`]: k.mess_id }), {})
      }));
      messResponse.Items?.forEach(mess => { messMap[mess.mess_id] = mess; });
    }

    // Get unique user IDs and fetch from Users table
    const uniqueUserIds = [...new Set(bookings.map(b => b.user_id))];
    const userMap = {};
    
    // Fetch users from Users table
    for (const userId of uniqueUserIds) {
      try {
        const { Item: user } = await docClient.send(new GetCommand({
          TableName: process.env.USERS_TABLE || "Users",
          Key: { user_id: userId }
        }));
        
        if (user) {
          const firstName = user.first_name || '';
          const lastName = user.last_name || '';
          userMap[userId] = {
            name: `${firstName} ${lastName}`.trim() || user.email || userId,
            email: user.email || null
          };
        } else {
          userMap[userId] = { name: userId, email: null };
        }
      } catch (err) {
        userMap[userId] = { name: userId, email: null };
      }
    }

    // Combine all data
    const enhancedBookings = bookings.map(booking => {
      const item = booking.item_type === 'room' ? roomsMap[booking.item_id] : messMap[booking.item_id];
      const user = userMap[booking.user_id] || { name: "Unknown Student", email: null };
      
      return {
        ...booking,
        itemName: item?.title || item?.name || "Item Not Found",
        itemImage: item?.cover_photo_url || null,
        studentName: user.name,
        studentEmail: user.email,
        itemAddress: item?.address || ""
      };
    });

    return { statusCode: 200, headers: corsHeaders, body: JSON.stringify(enhancedBookings) };

  } catch (error) {
    return { statusCode: 500, headers: corsHeaders, body: JSON.stringify({ message: error.message }) };
  }
};