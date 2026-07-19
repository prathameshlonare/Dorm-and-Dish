import { CognitoIdentityProviderClient, ListUsersCommand } from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION });
const dbClient = new DynamoDBClient({ region: process.env.AWS_REGION });
const docClient = DynamoDBDocumentClient.from(dbClient);

const USER_POOL_ID = process.env.USER_POOL_ID;
const ROOMS_TABLE_NAME = process.env.ROOMS_TABLE || "Rooms";
const MESS_TABLE_NAME = process.env.MESS_TABLE || "Mess";
const BOOKINGS_TABLE_NAME = process.env.BOOKINGS_TABLE || "Bookings";

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token"
};

export const handler = async (event) => {
  try {
    const claims = event.requestContext?.authorizer?.claims;
    if (!claims) {
      return {
        statusCode: 401,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" }),
      };
    }
    const userGroups = claims['cognito:groups'] || [];
    if (!userGroups.includes('admin')) {
      return {
        statusCode: 403,
        headers: corsHeaders,
        body: JSON.stringify({ message: "Forbidden: Only admins can access this resource." }),
      };
    }

    // --- Step 1: User Counts (Cognito) ---
    const listUsersParams = { UserPoolId: USER_POOL_ID };
    const usersResponse = await cognitoClient.send(new ListUsersCommand(listUsersParams));
    
    // ===== BADAL ITHE AHE: Total users chi count direct Cognito kadun ghya =====
    const totalUsers = usersResponse.Users.length-1;
    
    let totalStudents = 0;
    let totalOwners = 0;
    // Admin la count karnyachi garaj nahi, karan to totalUsers madhe adhiच ahe.

    usersResponse.Users.forEach(user => {
        const role = user.Attributes.find(attr => attr.Name === 'custom:role')?.Value;
        if (role === 'student') totalStudents++;
        else if (role === 'owner') totalOwners++;
    });

    // --- Step 2: DynamoDB Counts (All in Parallel) ---
    const createCountParams = (tableName, filter = {}) => ({
        TableName: tableName,
        ...filter,
        Select: "COUNT"
    });
    
    const roomsCountParams = createCountParams(ROOMS_TABLE_NAME);
    const messCountParams = createCountParams(MESS_TABLE_NAME);
    const activeBookingsParams = createCountParams(BOOKINGS_TABLE_NAME, {
        FilterExpression: "#st = :statusValue",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: { ":statusValue": "confirmed" }
    });
    const pendingRoomsParams = createCountParams(ROOMS_TABLE_NAME, {
        FilterExpression: "#st = :statusValue",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: { ":statusValue": "pending" }
    });
    const pendingMessParams = createCountParams(MESS_TABLE_NAME, {
        FilterExpression: "#st = :statusValue",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: { ":statusValue": "pending" }
    });

    const [
        roomsResponse,
        messResponse,
        activeBookingsResponse,
        pendingRoomsResponse,
        pendingMessResponse
    ] = await Promise.all([
        docClient.send(new ScanCommand(roomsCountParams)),
        docClient.send(new ScanCommand(messCountParams)),
        docClient.send(new ScanCommand(activeBookingsParams)),
        docClient.send(new ScanCommand(pendingRoomsParams)),
        docClient.send(new ScanCommand(pendingMessParams))
    ]);
    
    // --- Step 3: Final Stats Object Banva ---
    const stats = {
        totalUsers: totalUsers, // Cognito kadun aleli actual total count
        totalStudents,
        totalOwners,
        totalRooms: roomsResponse.Count,
        totalMess: messResponse.Count,
        activeBookings: activeBookingsResponse.Count,
        pendingRoomApprovals: pendingRoomsResponse.Count,
        pendingMessApprovals: pendingMessResponse.Count
    };

    // --- Step 4: Success Response Pathva ---
    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify(stats),
    };

  } catch (error) {
    console.error("Error fetching admin stats:", error);
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ message: "Error fetching admin statistics." }),
    };
  }
};