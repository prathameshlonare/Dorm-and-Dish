import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { LambdaClient as AWSSDKLambdaClient, InvokeCommand as AWSSDKInvokeCommand } from "@aws-sdk/client-lambda";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const lambdaClient = new AWSSDKLambdaClient({});

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    const headers = {
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,PUT"
    };

    if (event.httpMethod === "OPTIONS") {
        return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS setup" }) };
    }

    try {
        // Authorization
        if (!event.requestContext || !event.requestContext.authorizer || !event.requestContext.authorizer.claims) {
            return { statusCode: 401, headers, body: JSON.stringify({ message: "Unauthorized: No valid token" }) };
        }
        const userId = event.requestContext.authorizer.claims.sub;

        const reviewId = event.pathParameters?.reviewId;
        if (!reviewId) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing reviewId parameter" }) };
        }

        const body = JSON.parse(event.body);
        const { rating, criteria, text } = body;

        // Validation
        if (!rating || !criteria) {
             return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing rating or criteria" }) };
        }
        if (text && (text.length < 20 || text.length > 1000)) {
             return { statusCode: 400, headers, body: JSON.stringify({ message: "Review text must be between 20 and 1000 characters" }) };
        }

        // Fetch existing review (Reviews table uses composite key: review_id + created_at)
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

        // Verify Ownership
        if (review.user_id !== userId) {
            return { statusCode: 403, headers, body: JSON.stringify({ message: "Forbidden: You can only edit your own reviews" }) };
        }

        // Enforce 24-hour limit
        const createdTime = new Date(review.created_at).getTime();
        const currentTime = new Date().getTime();
        const hoursPassed = (currentTime - createdTime) / (1000 * 60 * 60);

        if (hoursPassed > 24) {
            return { statusCode: 403, headers, body: JSON.stringify({ message: "Edit window expired: Reviews can only be edited within 24 hours of posting." }) };
        }

        // Update Review
        const updatedTime = new Date().toISOString();
        const updateParams = {
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            Key: { review_id: review.review_id, created_at: review.created_at },
            UpdateExpression: "set rating = :r, criteria = :c, #txt = :t, edited = :e, editedAt = :ea",
            ExpressionAttributeNames: {
                "#txt": "text" // 'text' is a reserved word in dynamo
            },
            ExpressionAttributeValues: {
                ":r": Number(rating),
                ":c": {
                    cleanliness: Number(criteria.cleanliness),
                    accuracy: Number(criteria.accuracy),
                    communication: Number(criteria.communication),
                    location: Number(criteria.location),
                    value: Number(criteria.value)
                },
                ":t": text || "",
                ":e": true,
                ":ea": updatedTime
            },
            ReturnValues: "ALL_NEW"
        };

        const result = await docClient.send(new UpdateCommand(updateParams));

        // Trigger Recalculation
        try {
            await lambdaClient.send(new AWSSDKInvokeCommand({
                FunctionName: "calculateListingRatingFunction",
                InvocationType: "Event",
                Payload: JSON.stringify({ item_id: review.item_id })
            }));
        } catch (lambdaErr) {
            console.error("Failed to invoke calculation lambda:", lambdaErr);
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                message: "Review updated successfully",
                review: result.Attributes
            })
        };

    } catch (error) {
        console.error("Error updating review:", error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};