# RCA-03: Presigned S3 Upload Validation, CORS & Public Bucket Hardening

**Severity:** High (Security / Stored XSS & Public Bucket Exposure)  
**Affected Files:** `backend/lambda/generateUploadUrlFunction/index.mjs`, `infra/terraform/s3.tf`

## Symptom
1. `generateUploadUrlFunction` accepted any `itemType` string for S3 keys, allowed any `image/*` MIME type (including `image/svg+xml`), returned HTTP `500` for unauthenticated or invalid requests, and combined `Access-Control-Allow-Origin: *` with `Access-Control-Allow-Credentials: true`.
2. The original S3 bucket policy exported in `aws-backup` allowed public `s3:GetObject` (`Principal: *`) on all uploaded images.

## Root Cause
Input validation relied on `fileType.startsWith('image/')` and threw generic `Error` objects into a catch-all `500` block, while the S3 bucket relied on a wildcard read policy instead of private-by-default access.

## Fix
1. Restricted `itemType` to an allowlist (`rooms`, `mess`, `profile`) and `fileType` to safe raster formats (`image/jpeg`, `image/png`, `image/webp`).
2. Returned `401` when Cognito claims are absent, `400` on invalid JSON/parameters, and emitted `Access-Control-Allow-Credentials` only when `ALLOWED_ORIGIN` is explicitly set.
3. Enforced `aws_s3_bucket_public_access_block` (all 4 flags enabled), SSE-S3 AES256 encryption, and 7-day incomplete multipart cleanup in `infra/terraform/s3.tf`.

## Verification
- `backend/tests/handlers.test.mjs` verifies `401` on missing auth, `400` on `../secrets` `itemType` and `image/svg+xml`, `200` SigV4 presigned PUT URL (`X-Amz-Expires=600`), and clean CORS headers.
- `terraform validate` and `terraform plan -var="offline_plan=true"` verify the hardened S3 resources.
