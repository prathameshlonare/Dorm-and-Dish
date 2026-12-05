import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const s3Client = new S3Client({ region: process.env.AWS_REGION || "eu-north-1" });

const ALLOWED_ITEM_TYPES = new Set(["rooms", "mess", "profile"]);
const ALLOWED_MIME_EXTENSIONS = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
};

const allowedOrigin = process.env.ALLOWED_ORIGIN;
const corsHeaders = {
    "Access-Control-Allow-Origin": allowedOrigin || "*",
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,POST,GET",
    ...(allowedOrigin ? { "Access-Control-Allow-Credentials": true } : {}),
};

const jsonResponse = (statusCode, payload) => ({
    statusCode,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
});

export const handler = async (event) => {
    if (event.httpMethod === "OPTIONS" || event.requestContext?.http?.method === "OPTIONS") {
        return {
            statusCode: 204,
            headers: corsHeaders,
            body: "",
        };
    }

    try {
        if (!event.requestContext?.authorizer?.claims) {
            return jsonResponse(401, { message: "Unauthorized: User is not authenticated." });
        }

        let body;
        try {
            body = JSON.parse(event.body || "{}");
        } catch {
            return jsonResponse(400, { message: "Invalid JSON request body." });
        }

        const { fileType, itemType } = body;
        const extension = ALLOWED_MIME_EXTENSIONS[fileType];

        if (!ALLOWED_ITEM_TYPES.has(itemType)) {
            return jsonResponse(400, { message: "Invalid itemType. Allowed: rooms, mess, profile." });
        }

        if (!extension) {
            return jsonResponse(400, { message: "Invalid fileType. Allowed: image/jpeg, image/png, image/webp." });
        }

        const bucketName = process.env.BUCKET_NAME;
        if (!bucketName) {
            return jsonResponse(500, { message: "Server configuration error: BUCKET_NAME is not set." });
        }

        const region = process.env.AWS_REGION || "eu-north-1";
        const key = `${itemType}/${randomUUID()}.${extension}`;

        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            ContentType: fileType,
        });

        const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 600 });
        const imageUrl = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;

        return jsonResponse(200, { uploadUrl, imageUrl });
    } catch (error) {
        console.error("An error occurred:", error);
        return jsonResponse(500, { message: "Internal Server Error" });
    }
};
