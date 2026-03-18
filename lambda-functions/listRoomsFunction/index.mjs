import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token"
};

export const handler = async (event) => {
  console.log("EVENT RECEIVED:", JSON.stringify(event)); // Debugging sathi log

  try {
    const queryParams = event.queryStringParameters || {};
    console.log("QUERY PARAMS:", queryParams); // Check kara ki params yet ahet ka

    const {
        search, minPrice, maxPrice, gender, roomType, bathroom, kitchen,
        sortBy, lightBillIncluded
    } = queryParams;
    
    // 1. DynamoDB madhun fakt "Approved" rooms aanu (Filtering nantar karu)
    // Return all approved rooms - both available and booked
    // Frontend will handle showing availability status
    const params = {
      TableName: "Rooms",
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
        if (roomType) {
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

    // 3. Sorting
    if (sortBy === 'price_low_high') {
        items.sort((a, b) => a.rent - b.rent);
    } else if (sortBy === 'price_high_low') {
        items.sort((a, b) => b.rent - a.rent);
    } else if (sortBy === 'newest_first') {
        items.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    // 4. Data Transformation (Optional: Frontend sathi consistency)
    const transformedItems = items.map(item => ({
        ...item,
        price_per_month: item.rent, 
        // Jar tumhala menu/details pathvayche astil tar ithe map kara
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
      body: JSON.stringify({ message: "An error occurred.", error: error.message }),
    };
  }
};