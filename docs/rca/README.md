# Root Cause Analysis (RCA) & Hardening Log

Real bugs, security gaps, and infrastructure issues caught and resolved in **Dorm & Dish**:

| ID | Incident / Gap | Area | Fix Summary |
|---|---|---|---|
| [RCA-01](01-non-atomic-room-booking-race.md) | Non-atomic room payment confirmation & mess lock bug | Backend / DynamoDB | Replaced sequential updates with `TransactWriteCommand` (`409` on race) and skipped availability lock for `mess` |
| [RCA-02](02-lambda-esm-import-crash-and-reviews-key.md) | ESM cold-start crash & `Reviews` composite-key mismatch | Backend / Testing | Added 41-Lambda import smoke test, fixed `@aws-sdk/client-lambda` import, and queried `review_id` to pass `created_at` |
| [RCA-03](03-s3-presigned-upload-validation-and-cors.md) | Unvalidated S3 upload prefixes, SVG risk & public bucket | Security / S3 | Enforced `itemType` + raster MIME allowlists, proper `401`/`400` responses, and S3 public access block |
| [RCA-04](04-docker-subpath-tailwind-and-cve-hardening.md) | Docker `/dorm-dish` subpath break, Tailwind & CVEs | Docker / Nginx | Added `PUBLIC_URL=/`, copied Tailwind configs, upgraded Alpine packages (`0` fixable Trivy CVEs), `91.4%` smaller disk footprint |
| [RCA-05](05-terraform-cognito-lambda-cycle-and-iam.md) | Terraform Cognito-Lambda cycle & wildcard IAM policies | Terraform / IAM | Split `cognito_post_confirm` from the 40-Lambda `for_each` map and scoped IAM strictly to project ARNs |
