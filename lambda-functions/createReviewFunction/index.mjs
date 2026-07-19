import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

// Sanitize text input - strip HTML tags to prevent XSS
const sanitizeHtml = (str) => {
  if (!str) return '';
  return str.replace(/<[^>]*>/g, '').trim();
};

export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    // CORS Headers
    const headers = {
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
        "Access-Control-Allow-Headers": "Content-Type,Authorization",
        "Access-Control-Allow-Methods": "OPTIONS,POST"
    };

    try {
        if (event.httpMethod === "OPTIONS") {
            return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS setup" }) };
        }

        // 1. Authorization checks
        if (!event.requestContext || !event.requestContext.authorizer || !event.requestContext.authorizer.claims) {
            return { statusCode: 401, headers, body: JSON.stringify({ message: "Unauthorized: No valid token" }) };
        }

        const claims = event.requestContext.authorizer.claims;
        const userId = claims.sub;
        const groups = claims["cognito:groups"] || [];

        // Verify user is a student
        if (!groups.includes('student')) {
            return { statusCode: 403, headers, body: JSON.stringify({ message: "Forbidden: Only students can write reviews" }) };
        }

        // 2. Parse request body
        const body = JSON.parse(event.body);
        const { item_id, item_type, booking_id, rating, criteria, text } = body;

        // Basic validation
        if (!item_id || !item_type || !booking_id || rating === undefined || !criteria) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Missing required fields" }) };
        }

        // Validate rating range
        if (typeof rating !== 'number' || rating < 1 || rating > 5) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Rating must be a number between 1 and 5." }) };
        }

        const criteriaKeys = ['cleanliness', 'accuracy', 'communication', 'location', 'value'];
        for (const key of criteriaKeys) {
            if (criteria[key] === undefined || typeof criteria[key] !== 'number' || criteria[key] < 1 || criteria[key] > 5) {
                return { statusCode: 400, headers, body: JSON.stringify({ message: `Criteria ${key} must be a number between 1 and 5` }) };
            }
        }

        // Sanitize and validate text
        const sanitizedText = sanitizeHtml(text);
        if (sanitizedText.length > 2000) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Review text must not exceed 2000 characters." }) };
        }

        // 3. Verify booking exists and is completed
        const bookingResponse = await docClient.send(new GetCommand({
            TableName: process.env.BOOKINGS_TABLE || "Bookings",
            Key: { booking_id: booking_id }
        }));

        if (!bookingResponse.Item) {
            return { statusCode: 404, headers, body: JSON.stringify({ message: "Booking not found" }) };
        }

        const booking = bookingResponse.Item;

        if (booking.user_id !== userId) {
            return { statusCode: 403, headers, body: JSON.stringify({ message: "Unauthorized: Booking does not belong to user" }) };
        }

        if (booking.status !== "completed" && booking.status !== "confirmed") {
            return { statusCode: 403, headers, body: JSON.stringify({ message: "Forbidden: Can only review completed bookings" }) };
        }

        // Verify booking matches the item
        if (booking.item_id !== item_id) {
            return { statusCode: 400, headers, body: JSON.stringify({ message: "Booking item does not match reviewed item" }) };
        }

        // 4. Create Review ID (using REV#booking_id prevents duplicates for the same booking)
        const reviewId = `REV#${booking_id}`;

        // 5. Build Review Item
        const timestamp = new Date().toISOString();
        const reviewItem = {
            review_id: reviewId,
            user_id: userId,
            item_id: item_id,
            item_type: item_type,
            booking_id: booking_id,
            rating: Number(rating),
            criteria: {
                cleanliness: Number(criteria.cleanliness),
                accuracy: Number(criteria.accuracy),
                communication: Number(criteria.communication),
                location: Number(criteria.location),
                value: Number(criteria.value)
            },
            text: sanitizedText,
            created_at: timestamp,
            edited: false,
            helpful_count: 0,
            not_helpful_count: 0
        };

        // 6. Save to DynamoDB
        // Using condition expression to prevent overwriting an existing review for this booking
        try {
            await docClient.send(new PutCommand({
                TableName: process.env.REVIEWS_TABLE || "Reviews",
                Item: reviewItem,
                ConditionExpression: "attribute_not_exists(review_id)"
            }));
        } catch (error) {
            if (error.name === 'ConditionalCheckFailedException') {
                return { statusCode: 409, headers, body: JSON.stringify({ message: "A review already exists for this booking." }) };
            }
            throw error;
        }

        return {
            statusCode: 201,
            headers,
            body: JSON.stringify({
                message: "Review submitted successfully",
                review_id: reviewId
            })
        };

    } catch (error) {
        console.error("Error creating review:", error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};
