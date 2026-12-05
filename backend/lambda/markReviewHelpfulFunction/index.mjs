import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    const headers = {
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    };

    if (event.httpMethod === "OPTIONS") {
        return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS setup" }) };
    }

    try {
        if (!event.requestContext || !event.requestContext.authorizer || !event.requestContext.authorizer.claims) {
            return { statusCode: 401, headers, body: JSON.stringify({ message: "Unauthorized: No valid token" }) };
        }
        
        const reviewId = event.pathParameters?.reviewId;
        if (!reviewId) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing reviewId parameter" }) };
        }

        const body = JSON.parse(event.body);
        const { isHelpful } = body; // boolean true/false

        if (typeof isHelpful !== 'boolean') {
             return { statusCode: 400, headers, body: JSON.stringify({ message: "isHelpful boolean is required" }) };
        }

        // Fetch to ensure exists (Reviews table uses composite key: review_id + created_at)
        const reviewResponse = await docClient.send(new QueryCommand({
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            KeyConditionExpression: "review_id = :review_id",
            ExpressionAttributeValues: { ":review_id": reviewId },
            Limit: 1
        }));

        const review = reviewResponse.Items?.[0];
        if (!review) {
             return { statusCode: 404, headers, body: JSON.stringify({ message: "Review not found" }) };
        }

        // Note: For MVP we aren't tracking WHICH user voted to prevent duplicate votes per user. 
        // This just blindly increments the counter. In a production app, we would use a separate Vote table.
        
        const fieldToIncrement = isHelpful ? "helpful_count" : "not_helpful_count";

        const updateParams = {
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            Key: { review_id: review.review_id, created_at: review.created_at },
            UpdateExpression: `SET ${fieldToIncrement} = if_not_exists(${fieldToIncrement}, :zero) + :inc`,
            ExpressionAttributeValues: {
                ":inc": 1,
                ":zero": 0
            },
            ReturnValues: "UPDATED_NEW"
        };

        const result = await docClient.send(new UpdateCommand(updateParams));

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                message: "Vote recorded",
                counts: result.Attributes
            })
        };

    } catch (error) {
        console.error("Error updating helpful count:", error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};