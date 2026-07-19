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

        const [usersScanResult, profilesScanResult] = await Promise.all([
            docClient.send(new ScanCommand({ 
                TableName: process.env.USERS_TABLE || "Users", 
                ProjectionExpression: "user_id, #r, created_at",
                ExpressionAttributeNames: { "#r": "role" }
            })),
            docClient.send(new ScanCommand({ TableName: process.env.USER_PROFILES_TABLE || "UserProfiles", ProjectionExpression: "user_id, created_at" }))
        ]);

        const users = usersScanResult.Items || [];
        const profiles = profilesScanResult.Items || [];

        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        let totalUsers = 0;
        let students = 0;
        let owners = 0;
        let newUsersLast30Days = 0;
        let newUsersLast7Days = 0;

        const dailySignups = {};

        const createdAtMap = {};
        profiles?.forEach(profile => {
            if (profile.created_at) {
                createdAtMap[profile.user_id] = profile.created_at;
            }
        });

        users?.forEach(user => {
            totalUsers++;
            
            if (user.role === 'student') students++;
            else if (user.role === 'owner') owners++;
            
            const createdAt = user.created_at || createdAtMap[user.user_id];
            if (createdAt) {
                const signupDate = new Date(createdAt);
                if (signupDate >= thirtyDaysAgo) {
                    newUsersLast30Days++;
                    if (signupDate >= sevenDaysAgo) {
                        newUsersLast7Days++;
                    }
                    
                    const dateKey = signupDate.toISOString().split('T')[0];
                    dailySignups[dateKey] = (dailySignups[dateKey] || 0) + 1;
                }
            }
        });

        const data = {
            totalUsers,
            students,
            owners,
            newUsersLast30Days,
            newUsersLast7Days,
            dailySignups
        };

        return {
            statusCode: 200,
            headers: corsHeaders,
            body: JSON.stringify(data)
        };

    } catch (error) {
        console.error("Error fetching user growth:", error);
        return {
            statusCode: 500,
            headers: corsHeaders,
            body: JSON.stringify({ message: "Error fetching user growth data" })
        };
    }
};
