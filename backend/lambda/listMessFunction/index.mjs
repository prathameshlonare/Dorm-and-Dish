import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token"
};

// Haversine distance in km
function haversineDistance(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export const handler = async (event) => {
    try {
        const queryParams = event.queryStringParameters || {};
        const {
            searchQuery, minPrice, maxPrice, messType, sortBy,
            lat, lng, maxDistance
        } = queryParams;

        // 1. DynamoDB Scan: Get ALL Approved & Available Messes
        const params = {
            TableName: process.env.MESS_TABLE || "Mess",
            FilterExpression: "availability = :isAvailable AND #st = :statusValue",
            ExpressionAttributeNames: { "#st": "status" },
            ExpressionAttributeValues: {
                ":isAvailable": true,
                ":statusValue": "approved"
            },
        };

        const command = new ScanCommand(params);
        const response = await docClient.send(command);
        let items = response.Items || [];

        // 2. JavaScript Filtering (Robust & Case-Insensitive)
        items = items.filter(item => {
            // A. Search Query (Name or Address)
            if (searchQuery) {
                const q = searchQuery.toLowerCase().trim();
                const name = (item.name || "").toLowerCase();
                const address = (item.address || "").toLowerCase();

                if (!name.includes(q) && !address.includes(q)) {
                    return false;
                }
            }

        // B. Price Filter — pricing.monthlyTwoTime is an object {halfTiffin, fullTiffin}
        let monthlyPrice = null;
        if (item.pricing?.monthlyTwoTime?.fullTiffin) {
            monthlyPrice = Number(item.pricing.monthlyTwoTime.fullTiffin);
        } else if (item.pricing?.monthlyOneTime?.fullTiffin) {
            monthlyPrice = Number(item.pricing.monthlyOneTime.fullTiffin);
        } else if (item.price_per_month) {
            monthlyPrice = Number(item.price_per_month);
        }

        if (minPrice && monthlyPrice !== null && monthlyPrice < Number(minPrice)) return false;
        if (maxPrice && monthlyPrice !== null && monthlyPrice > Number(maxPrice)) return false;

            // C. Mess Type Filter
            if (messType && messType !== 'all') {
                // Database madhe 'messType' field check kara
                // Values: 'veg', 'non-veg', 'both'
                if (item.messType !== messType) return false;
            }

            return true;
        });

        // 3. Location-based distance filtering
        const hasLocation = lat && lng;
        const userLat = hasLocation ? parseFloat(lat) : null;
        const userLng = hasLocation ? parseFloat(lng) : null;
        const maxDistKm = maxDistance ? parseFloat(maxDistance) : null;

        if (hasLocation) {
            items = items
                .map(item => {
                    const itemLat = item.location?.lat;
                    const itemLng = item.location?.lng ?? item.location?.long;
                    if (itemLat == null || itemLng == null) return null;
                    const distance = haversineDistance(userLat, userLng, itemLat, itemLng);
                    return { ...item, distance: Math.round(distance * 10) / 10 };
                })
                .filter(item => {
                    if (item === null) return false;
                    if (maxDistKm && item.distance > maxDistKm) return false;
                    return true;
                });
        }

        // 4. Sorting
        if (sortBy === 'price_low_high') {
            items.sort((a, b) => (Number(a.pricing?.monthlyTwoTime) || 0) - (Number(b.pricing?.monthlyTwoTime) || 0));
        } else if (sortBy === 'price_high_low') {
            items.sort((a, b) => (Number(b.pricing?.monthlyTwoTime) || 0) - (Number(a.pricing?.monthlyTwoTime) || 0));
        } else if (sortBy === 'newest_first') {
            items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        } else if (sortBy === 'distance_closest' && hasLocation) {
            items.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
        }

        // 5. Data Transformation (Frontend Compatibility)
        // Frontend 'MessCard' la 'price_per_month' ani 'menu' structure lagte
        const transformedItems = items.map(item => {
            let finalPrice = 0;

            // Priority 1: Navin Structure (pricing object)
            if (item.pricing && item.pricing.monthlyTwoTime) {
                finalPrice = item.pricing.monthlyTwoTime;
            }
            // Priority 2: Juna Structure (flat price_per_month)
            else if (item.price_per_month) {
                // Kadhikadhi price_per_month chukun object mhanun save zala asu shakto
                if (typeof item.price_per_month === 'object') {
                    finalPrice = item.price_per_month.monthlyTwoTime || item.price_per_month.fullTiffinPrice || 0;
                } else {
                    finalPrice = item.price_per_month;
                }
            }

            // Ensure it's a number
            finalPrice = Number(finalPrice) || 0;

            return {
                ...item,
                price_per_month: finalPrice, // Ata he nehmi number asel
                menu: {
                    type: item.messType || 'veg',
                    vegItems: item.menu?.vegItems || [],
                    nonVegItems: item.menu?.nonVegItems || []
                }
            };
        });

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify(transformedItems),
        };

    } catch (error) {
        console.error("Error:", error);
        return {
            statusCode: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "An error occurred." }),
        };
    }
};