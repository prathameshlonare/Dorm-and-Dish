import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, GetCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    const headers = {
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,GET"
    };

    if (event.httpMethod === "OPTIONS") {
        return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS setup" }) };
    }

    try {
        const itemId = event.pathParameters?.itemId;
        if (!itemId) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing itemId parameter" }) };
        }

        // Get query parameters for pagination/sorting
        const limit = event.queryStringParameters?.limit ? parseInt(event.queryStringParameters.limit) : 10;
        const lastKey = event.queryStringParameters?.lastEvaluatedKey ? JSON.parse(decodeURIComponent(event.queryStringParameters.lastEvaluatedKey)) : undefined;

        // 1. Fetch Summary from Cache Table
        let summary = null;
        try {
            const summaryResponse = await docClient.send(new GetCommand({
                TableName: process.env.LISTING_RATINGS_TABLE || "ListingRatings",
                Key: { item_id: itemId }
            }));
            summary = summaryResponse.Item || null;
        } catch (err) {
            console.error("Could not fetch summary cache:", err);
            // Non-fatal, we can still return reviews
        }

        // 2. Fetch Reviews from GSI1
        const queryParams = {
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            IndexName: "item_id-index",
            KeyConditionExpression: "item_id = :item_id",
            ExpressionAttributeValues: {
                ":item_id": itemId
            },
            Limit: limit,
            ScanIndexForward: false // Sort descending (newest first) based on created_at SK
        };

        if (lastKey) {
            queryParams.ExclusiveStartKey = lastKey;
        }

        const reviewsResponse = await docClient.send(new QueryCommand(queryParams));
        
        // Enhance reviews with basic profile info if needed (for MVP, we assume user_id is enough or frontend fetches profile)
        // Alternatively we can denormalize user_name into the review table on creation
        const reviews = reviewsResponse.Items || [];

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                reviews: reviews,
                summary: summary,
                pagination: {
                    lastEvaluatedKey: reviewsResponse.LastEvaluatedKey ? encodeURIComponent(JSON.stringify(reviewsResponse.LastEvaluatedKey)) : null,
                    hasMore: !!reviewsResponse.LastEvaluatedKey
                }
            })
        };

    } catch (error) {
        console.error("Error fetching reviews:", error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};