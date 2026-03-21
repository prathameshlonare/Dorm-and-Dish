import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,GET"
};

export const handler = async (event) => {
    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers: corsHeaders, body: '' };
    }

    try {
        const userGroups = event.requestContext.authorizer.claims['cognito:groups'] || [];
        if (!userGroups.includes('admin')) {
            return {
                statusCode: 403,
                headers: corsHeaders,
                body: JSON.stringify({ message: "Forbidden: Admin access required" })
            };
        }

        const scanParams = {
            TableName: "UserProfiles",
            ProjectionExpression: "created_at, custom_role"
        };

        const { Items: profiles } = await docClient.send(new ScanCommand(scanParams));

        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        let totalUsers = 0;
        let students = 0;
        let owners = 0;
        let newUsersLast30Days = 0;
        let newUsersLast7Days = 0;

        const dailySignups = {};

        profiles?.forEach(profile => {
            totalUsers++;
            
            if (profile.custom_role === 'student') students++;
            else if (profile.custom_role === 'owner') owners++;
            
            if (profile.created_at) {
                const signupDate = new Date(profile.created_at);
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
            body: JSON.stringify({ message: "Error fetching user growth data", error: error.message })
        };
    }
};
