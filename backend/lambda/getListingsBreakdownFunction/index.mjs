import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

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
            return {
                statusCode: 401,
                headers: corsHeaders,
                body: JSON.stringify({ message: "Unauthorized: Missing authorizer context" })
            };
        }
        const userGroups = claims['cognito:groups'] || [];
        if (!userGroups.includes('admin')) {
            return {
                statusCode: 403,
                headers: corsHeaders,
                body: JSON.stringify({ message: "Forbidden: Admin access required" })
            };
        }

        const [roomsResponse, messResponse] = await Promise.all([
            docClient.send(new ScanCommand({ TableName: process.env.ROOMS_TABLE || "Rooms" })),
            docClient.send(new ScanCommand({ TableName: process.env.MESS_TABLE || "Mess" }))
        ]);

        const rooms = roomsResponse.Items || [];
        const mess = messResponse.Items || [];

        const roomsBreakdown = {
            total: rooms.length,
            pending: rooms.filter(r => r.status === 'pending').length,
            available: rooms.filter(r => (r.status === 'available' || r.status === 'approved') && r.availability !== false).length,
            occupied: rooms.filter(r => r.availability === false).length,
            maintenance: rooms.filter(r => r.status === 'maintenance').length,
            rejected: rooms.filter(r => r.status === 'rejected').length
        };

        const messBreakdown = {
            total: mess.length,
            pending: mess.filter(m => m.status === 'pending').length,
            available: mess.filter(m => (m.status === 'available' || m.status === 'approved') && m.availability !== false).length,
            occupied: mess.filter(m => m.availability === false).length,
            maintenance: mess.filter(m => m.status === 'maintenance').length,
            rejected: mess.filter(m => m.status === 'rejected').length
        };

        const totalListings = roomsBreakdown.total + messBreakdown.total;

        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify({
                totalListings,
                rooms: roomsBreakdown,
                mess: messBreakdown
            })
        };

    } catch (error) {
        console.error("Error fetching listings breakdown:", error);
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({ message: "Error fetching listings breakdown" })
        };
    }
};
