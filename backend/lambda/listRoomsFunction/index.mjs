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
  console.log("Handler invoked:", event.requestContext?.httpMethod || event.httpMethod, event.requestContext?.resourcePath || event.path);

  try {
    const queryParams = event.queryStringParameters || {};
    console.log("QUERY PARAMS:", queryParams);

    const {
        search, minPrice, maxPrice, gender, roomType, bathroom, kitchen,
        sortBy, lightBillIncluded,
        lat, lng, maxDistance
    } = queryParams;
    
    // 1. DynamoDB madhun fakt "Approved" rooms aanu (Filtering nantar karu)
    // Return all approved rooms - both available and booked
    // Frontend will handle showing availability status
    const params = {
      TableName: process.env.ROOMS_TABLE || "Rooms",
      FilterExpression: "#st = :statusValue",
      ExpressionAttributeNames: { "#st": "status" },
      ExpressionAttributeValues: {
        ":statusValue": "approved"
      },
    };

    const command = new ScanCommand(params);
    const response = await docClient.send(command);
    let items = response.Items || [];

    console.log("TOTAL ROOMS FOUND (Before Filter):", items.length);

    // 2. JavaScript Filtering (Jast Reliable)
    items = items.filter(item => {
        // Filter out unavailable rooms (booked or deleted owner's rooms)
        const isAvailable = item.availability !== false && item.availability !== 'false';
        if (!isAvailable) return false;

        let isMatch = true;

        // A. Search (Case-Insensitive)
        if (search) {
            const searchTerm = search.toLowerCase();
            const title = item.title ? item.title.toLowerCase() : "";
            const address = item.address ? item.address.toLowerCase() : "";
            if (!title.includes(searchTerm) && !address.includes(searchTerm)) {
                isMatch = false;
            }
        }

        // B. Price Filter (Safe Number Conversion)
        const rent = Number(item.rent);
        if (minPrice && rent < Number(minPrice)) isMatch = false;
        if (maxPrice && rent > Number(maxPrice)) isMatch = false;

        // C. Gender
        if (gender && gender !== 'any') {
            if (item.gender !== gender) isMatch = false;
        }

        // D. Room Type (Split comma-separated values)
        if (roomType && roomType !== 'all') {
            const types = roomType.split(','); // e.g., ['single', 'double']
            if (!types.includes(item.roomType)) isMatch = false;
        }

        // E. Bathroom
        if (bathroom && bathroom !== 'any') {
            if (item.bathroom !== bathroom) isMatch = false;
        }

        // F. Light Bill (Boolean check)
        if (lightBillIncluded === 'true') {
            if (item.lightBillIncluded !== true) isMatch = false;
        }

        return isMatch;
    });

    console.log("TOTAL ROOMS AFTER FILTER:", items.length);

    // 4. Location-based distance filtering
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

    console.log("TOTAL ROOMS AFTER DISTANCE FILTER:", items.length);

    // 5. Sorting
    if (sortBy === 'price_low_high') {
        items.sort((a, b) => a.rent - b.rent);
    } else if (sortBy === 'price_high_low') {
        items.sort((a, b) => b.rent - a.rent);
    } else if (sortBy === 'newest_first') {
        items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'distance_closest' && hasLocation) {
        items.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }

    // 6. Data Transformation
    const transformedItems = items.map(item => ({
        ...item,
        price_per_month: item.rent,
    }));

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