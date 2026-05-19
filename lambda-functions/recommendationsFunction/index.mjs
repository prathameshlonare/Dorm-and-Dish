import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, ScanCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "eu-north-1" });
const docClient = DynamoDBDocumentClient.from(client);

const corsHeaders = {
  "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
  "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
  "Access-Control-Allow-Methods": "OPTIONS,GET"
};

// ===== HAVERSINE DISTANCE =====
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

// ===== ROOM TYPE MAPPING =====
const ROOM_TYPE_MAP = {
  "private": "single",
  "shared-2": "double",
  "shared-3+": "triple"
};

// ===== GENDER MAPPING =====
const GENDER_MAP = {
  "male": ["boys", "any"],
  "female": ["girls", "any"],
  "other": ["any"]
};

// ===== ROOM SCORING =====
function scoreRoom(room, profile) {
  const { room: roomPref, personal, mess } = profile;
  let score = 0;
  const reasons = [];

  // Priority 1: Budget Match (35 points)
  const userBudget = Number(roomPref.budget);
  const roomRent = Number(room.rent);
  if (!isNaN(userBudget) && !isNaN(roomRent)) {
    if (roomRent < userBudget * 0.7) {
      score += 15;
      reasons.push(`Below your budget range (₹${roomRent.toLocaleString('en-IN')})`);
    } else if (roomRent <= userBudget) {
      score += 35;
      reasons.push(`Within your budget (₹${roomRent.toLocaleString('en-IN')})`);
    } else if (roomRent <= userBudget * 1.2) {
      score += 20;
      reasons.push(`Slightly above budget (₹${roomRent.toLocaleString('en-IN')})`);
    }
  }

  // Priority 2: Proximity to College (10 points) - Filter > 10km
  const collegeLat = personal?.collegeLat;
  const collegeLng = personal?.collegeLng;
  const roomLat = room.location?.lat;
  const roomLng = room.location?.lng ?? room.location?.long;
  if (collegeLat != null && collegeLng != null && roomLat != null && roomLng != null) {
    const distance = haversineDistance(collegeLat, collegeLng, roomLat, roomLng);
    if (distance > 10) {
      return { score: 0, reasons: [], isEligible: false };
    }
    if (distance < 2) {
      score += 10;
      reasons.push(`Very close to your college`);
    } else if (distance <= 5) {
      score += 5;
      reasons.push(`Near your college`);
    } else if (distance <= 10) {
      score += 2;
      reasons.push(`Within 10km of your college`);
    }
  } else {
    return { score: 0, reasons: [], isEligible: false };
  }

  // Priority 3: Room Type Match (25 points)
  const preferredRoomType = roomPref.roomType;
  const expectedRoomType = ROOM_TYPE_MAP[preferredRoomType];
  if (expectedRoomType) {
    if (room.roomType === expectedRoomType) {
      score += 25;
      reasons.push(`Matches your preferred room type (${room.roomType.charAt(0).toUpperCase() + room.roomType.slice(1)})`);
    } else {
      // Partial match: adjacent sizes
      const sizes = ["single", "double", "triple"];
      const prefIdx = sizes.indexOf(expectedRoomType);
      const actualIdx = sizes.indexOf(room.roomType);
      if (prefIdx !== -1 && actualIdx !== -1 && Math.abs(prefIdx - actualIdx) === 1) {
        score += 12;
        reasons.push(`Similar room type (${room.roomType.charAt(0).toUpperCase() + room.roomType.slice(1)})`);
      }
    }
  }

  // Priority 4: Amenities Overlap (20 points)
  const requiredAmenities = roomPref.amenities || [];
  if (requiredAmenities.length > 0) {
    const roomFacilities = (room.facilities || []).map(f => f.toLowerCase());
    const matched = requiredAmenities.filter(a => roomFacilities.includes(a.toLowerCase()));
    const amenityScore = (matched.length / requiredAmenities.length) * 20;
    score += amenityScore;
    if (matched.length > 0) {
      reasons.push(`Has ${matched.length} of your required amenities (${matched.slice(0, 3).map(a => a.charAt(0).toUpperCase() + a.slice(1)).join(', ')})`);
    }
  } else {
    score += 10; // Neutral if no preferences set
  }

  // Priority 5: Gender Compatibility (10 points)
  const userGender = personal?.gender;
  if (userGender && GENDER_MAP[userGender]) {
    const allowedGenders = GENDER_MAP[userGender];
    if (allowedGenders.includes(room.gender)) {
      score += 10;
      if (room.gender === "any") {
        reasons.push("Open to all genders");
      } else {
        reasons.push(`Matches your gender preference`);
      }
    }
  }

  return { score: Math.round(score), reasons };
}

// ===== MESS SCORING =====
function scoreMess(mess, profile) {
  const { mess: messPref, personal } = profile;
  let score = 0;
  const reasons = [];

  // Priority 1: Distance Filter (strictly <= 10km)
  const collegeLat = personal?.collegeLat;
  const collegeLng = personal?.collegeLng;
  const messLat = mess.location?.lat;
  const messLng = mess.location?.lng ?? mess.location?.long;
  
  let distance = null;
  if (collegeLat != null && collegeLng != null && messLat != null && messLng != null) {
    distance = haversineDistance(collegeLat, collegeLng, messLat, messLng);
    if (distance > 10) {
      // Hard cap at 10km
      return { score: 0, reasons: [], isEligible: false };
    } else if (distance <= 1) {
      score += 30;
      reasons.push(`Very close to your college`);
    } else if (distance <= 3) {
      score += 20;
      reasons.push(`Near your college`);
    } else if (distance <= 10) {
      score += 10;
      reasons.push(`Within 10km of your college`);
    }
  } else {
    return { score: 0, reasons: [], isEligible: false };
  }

  // 2. Budget Match (Priority 1, 50 points max)
  const userBudget = Number(messPref.budget);
  let messPrice = mess.pricing?.monthlyTwoTime?.fullTiffin;
  if (messPrice == null) {
    messPrice = mess.pricing?.monthlyOneTime?.fullTiffin;
  }
  messPrice = Number(messPrice);
  
  if (!isNaN(userBudget) && !isNaN(messPrice) && messPrice > 0) {
    const diff = Math.abs(messPrice - userBudget) / userBudget;
    if (messPrice < userBudget && diff > 0.1) {
      score += 35;
      reasons.push(`Below your budget (₹${messPrice.toLocaleString('en-IN')})`);
    } else if (diff <= 0.1) {
      score += 50;
      reasons.push(`Within your budget (₹${messPrice.toLocaleString('en-IN')})`);
    } else if (messPrice <= userBudget * 1.25) {
      score += 25;
      reasons.push(`Slightly above budget (₹${messPrice.toLocaleString('en-IN')})`);
    }
  }

  // 3. Food Type Match (10 points)
  const userFoodPref = messPref.foodPref;
  const messType = mess.messType || mess.menu?.type;
  if (userFoodPref === "vegetarian") {
    if (messType === "veg") {
      score += 10;
      reasons.push("Pure vegetarian mess");
    } else if (messType === "both") {
      score += 5;
    }
  } else if (userFoodPref === "non-veg" && messType === "both") {
    score += 10;
    reasons.push("Offers non-veg options");
  } else if (userFoodPref === "both") {
    score += 10;
    reasons.push("Flexible food options");
  }

  // 4. Service Type Match (10 points)
  const userServiceType = messPref.serviceType;
  if (userServiceType === "any" || userServiceType === "tiffin" || userServiceType === "dine-in") {
    score += 10;
  }

  return { score: Math.round(score), reasons, isEligible: true };
}

// ===== MAIN HANDLER =====
export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: corsHeaders, body: '' };
  }

  try {
    const userId = event.requestContext?.authorizer?.claims?.sub;
    if (!userId) {
      return {
        statusCode: 401,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Unauthorized" })
      };
    }

    const queryParams = event.queryStringParameters || {};
    const type = queryParams.type;
    const limit = parseInt(queryParams.limit) || 8;
    const minScore = parseInt(queryParams.minScore) || 30;

    if (type !== "room" && type !== "mess") {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({ error: "Invalid type", message: "Type must be 'room' or 'mess'" })
      };
    }

    // 1. Get user profile
    const profileParams = {
      TableName: process.env.USER_PROFILES_TABLE || "UserProfiles",
      KeyConditionExpression: "user_id = :uid",
      ExpressionAttributeValues: { ":uid": userId }
    };
    const profileResponse = await docClient.send(new QueryCommand(profileParams));
    const profile = profileResponse.Items?.[0];

    if (!profile || profile.profileType !== "completed") {
      return {
        statusCode: 400,
        headers: corsHeaders,
        body: JSON.stringify({
          error: "Profile not completed",
          message: "Complete your profile to get personalized recommendations"
        })
      };
    }

    // 2. Scan listings
    const tableName = type === "room" ? (process.env.ROOMS_TABLE || "Rooms") : (process.env.MESS_TABLE || "Mess");
    const scanParams = {
      TableName: tableName,
      FilterExpression: "#st = :status AND (#av = :avail OR attribute_not_exists(#av))",
      ExpressionAttributeNames: { "#st": "status", "#av": "availability" },
      ExpressionAttributeValues: { ":status": "approved", ":avail": true }
    };
    const scanResponse = await docClient.send(new ScanCommand(scanParams));
    const listings = scanResponse.Items || [];

    // 3. Score each listing
    const scored = listings.map(item => {
      const result = type === "room" ? scoreRoom(item, profile) : scoreMess(item, profile);
      const enriched = { 
        ...item, 
        recommendationScore: result.score, 
        matchReasons: result.reasons,
        isEligible: result.isEligible !== false // Preserve eligibility flag
      };

      // Add distance from college for rooms and messes
      const collegeLat = profile.personal?.collegeLat;
      const collegeLng = profile.personal?.collegeLng;
      const itemLat = item.location?.lat;
      const itemLng = item.location?.lng ?? item.location?.long;
      if (collegeLat != null && collegeLng != null && itemLat != null && itemLng != null) {
        const distance = haversineDistance(collegeLat, collegeLng, itemLat, itemLng);
        enriched.distance = Math.round(distance * 10) / 10;
      }

      return enriched;
    });

    // 4. Filter, sort, limit
    const filtered = scored
      .filter(item => item.isEligible && item.recommendationScore >= minScore)
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit);

    return {
      statusCode: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({
        recommendations: filtered,
        total: filtered.length
      })
    };

  } catch (error) {
    console.error("Error in recommendations:", error);
    return {
      statusCode: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ message: "An error occurred." })
    };
  }
};
