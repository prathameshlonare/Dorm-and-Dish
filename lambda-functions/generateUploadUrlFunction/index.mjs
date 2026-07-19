import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

const s3Client = new S3Client({ region: process.env.AWS_REGION });
const BUCKET_NAME = process.env.BUCKET_NAME;

const corsHeaders = {
    "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*", // Better: Specific domains tak
    "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
    "Access-Control-Allow-Methods": "OPTIONS,POST,GET", // GET add kela
    "Access-Control-Allow-Credentials": true
};

export const handler = async (event) => {
    // Handle the preflight OPTIONS request
    if (event.httpMethod === 'OPTIONS' || event.requestContext?.http?.method === 'OPTIONS') {
        return {
            statusCode: 204,
            headers: corsHeaders,
            body: ''
        };
    }
  
    try {
        if (!event.requestContext.authorizer?.claims) {
            throw new Error("User is not authenticated.");
        }

        const body = JSON.parse(event.body || '{}');
        const fileType = body.fileType;
        const itemType = body.itemType; 

        // Server-side validation
        if (!fileType || !itemType || !fileType.startsWith('image/')) {
            throw new Error("Invalid request body. 'fileType' and 'itemType' are required and must be an image.");
        }

        const fileExtension = fileType.split('/')[1] || 'jpg';
        const key = `${itemType}/${randomUUID()}.${fileExtension}`; // rooms/uuid.jpg

        const command = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: key,
            ContentType: fileType,
            // ACL set karnyachi garaj nahi, apan Bucket Policy vaparnar ahot
        });
        
        const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 600 });
        // SECURITY: In production, use CloudFront signed URLs instead of direct S3 URLs
        // to prevent public access to S3 objects and enable CDN caching.
        const imageUrl = `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;

        return {
            statusCode: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ uploadUrl, imageUrl })
        };

    } catch (error) {
        console.error("An error occurred:", error);
        return { 
            statusCode: 500, 
            headers: { ...corsHeaders, "Content-Type": "application/json" },
            body: JSON.stringify({ message: "Internal Server Error" }) 
        };
    }
};