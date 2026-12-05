import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { LambdaClient as AWSSDKLambdaClient, InvokeCommand as AWSSDKInvokeCommand } from "@aws-sdk/client-lambda";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const lambdaClient = new AWSSDKLambdaClient({});

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    const headers = {
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,DELETE"
    };

    if (event.httpMethod === "OPTIONS") {
        return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS setup" }) };
    }

    try {
        if (!event.requestContext || !event.requestContext.authorizer || !event.requestContext.authorizer.claims) {
            return { statusCode: 401, headers, body: JSON.stringify({ message: "Unauthorized: No valid token" }) };
        }
        
        const claims = event.requestContext.authorizer.claims;
        const userId = claims.sub;
        const groups = claims["cognito:groups"] || [];
        const isAdmin = groups.includes('admin');

        const reviewId = event.pathParameters?.reviewId;
        if (!reviewId) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing reviewId parameter" }) };
        }

        // 1. Fetch Review (Reviews table uses composite key: review_id + created_at)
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

        const itemId = review.item_id;

        // 2. Verify permissions (Owner or Admin)
        if (review.user_id !== userId && !isAdmin) {
             return { statusCode: 403, headers, body: JSON.stringify({ message: "Forbidden: You can only delete your own reviews" }) };
        }

        // 3. Delete Review
        await docClient.send(new DeleteCommand({
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            Key: { review_id: review.review_id, created_at: review.created_at }
        }));

        // 4. Trigger Recalculation (Async Invocation)
        try {
            await lambdaClient.send(new AWSSDKInvokeCommand({
                FunctionName: "calculateListingRatingFunction",
                InvocationType: "Event", // Asynchronous
                Payload: JSON.stringify({ item_id: itemId })
            }));
            console.log(`Triggered recalculation for item ${itemId}`);
        } catch (lambdaErr) {
            console.error("Failed to invoke calculation lambda:", lambdaErr);
            // We don't fail the deletion if recalculation trigger fails, but log it.
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({ message: "Review deleted successfully" })
        };

    } catch (error) {
        console.error("Error deleting review:", error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};