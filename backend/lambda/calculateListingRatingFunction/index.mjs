import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, QueryCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);

// This function can be called via Lambda or invoked directly by other Lambdas
// For MVP we can set it up to be called synchronously by write operations
export const handler = async (event) => {
    console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

    // Handle invocation from other lambdas directly passing item_id
    let item_id;
    if (event.item_id) {
        item_id = event.item_id;
    } else if (event.body) {
        const body = JSON.parse(event.body);
        item_id = body.item_id;
    }

    if (!item_id) {
        return { statusCode: 400, body: JSON.stringify({ message: "item_id is required" }) };
    }

    try {
        // 1. Fetch all reviews for the item
        const reviewsResponse = await docClient.send(new QueryCommand({
            TableName: process.env.REVIEWS_TABLE || "Reviews",
            IndexName: "item_id-index",
            KeyConditionExpression: "item_id = :item_id",
            ExpressionAttributeValues: {
                ":item_id": item_id
            }
        }));

        const reviews = reviewsResponse.Items || [];
        const total_reviews = reviews.length;

        // If no reviews, save a null state
        if (total_reviews === 0) {
            await docClient.send(new PutCommand({
                TableName: process.env.LISTING_RATINGS_TABLE || "ListingRatings",
                Item: {
                    item_id: item_id,
                    overall_rating: 0,
                    total_reviews: 0,
                    rating_distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
                    criteria_averages: { cleanliness: 0, accuracy: 0, communication: 0, location: 0, value: 0 },
                    updated_at: new Date().toISOString()
                }
            }));
            return { statusCode: 200, body: JSON.stringify({ message: "Rating cache cleared (0 reviews)" }) };
        }

        // 2. Calculate aggregations
        let sumRating = 0;
        let dist = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 };
        let sumCriteria = { cleanliness: 0, accuracy: 0, communication: 0, location: 0, value: 0 };

        for (const review of reviews) {
            // Overall sum
            sumRating += review.rating;

            // Distribution count
            const star = Math.round(review.rating).toString();
            if (dist[star] !== undefined) dist[star] += 1;

            // Criteria sum
            if (review.criteria) {
                sumCriteria.cleanliness += review.criteria.cleanliness || 0;
                sumCriteria.accuracy += review.criteria.accuracy || 0;
                sumCriteria.communication += review.criteria.communication || 0;
                sumCriteria.location += review.criteria.location || 0;
                sumCriteria.value += review.criteria.value || 0;
            }
        }

        // Calculate averages, round to 1 decimal
        const avg = (val, count) => Math.round((val / count) * 10) / 10;

        const ratingData = {
            item_id: item_id,
            overall_rating: avg(sumRating, total_reviews),
            total_reviews: total_reviews,
            rating_distribution: dist,
            criteria_averages: {
                cleanliness: avg(sumCriteria.cleanliness, total_reviews),
                accuracy: avg(sumCriteria.accuracy, total_reviews),
                communication: avg(sumCriteria.communication, total_reviews),
                location: avg(sumCriteria.location, total_reviews),
                value: avg(sumCriteria.value, total_reviews)
            },
            updated_at: new Date().toISOString()
        };

        // 3. Save to Cache Table
        await docClient.send(new PutCommand({
            TableName: process.env.LISTING_RATINGS_TABLE || "ListingRatings",
            Item: ratingData
        }));

        return {
            statusCode: 200,
            body: JSON.stringify({ message: "Rating cache updated", data: ratingData })
        };

    } catch (error) {
        console.error("Error calculating listing ratings:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ message: "Internal server error" })
        };
    }
};