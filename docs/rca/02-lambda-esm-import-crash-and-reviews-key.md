# RCA-02: Lambda ESM Cold-Start Crash & `Reviews` Composite-Key Mismatch

**Severity:** Critical (Runtime Crash + DynamoDB ValidationFailure)  
**Affected Files:** `backend/lambda/deleteReviewFunction/index.mjs`, `backend/lambda/updateReviewFunction/index.mjs`, `backend/lambda/markReviewHelpfulFunction/index.mjs`

## Symptom
1. Running `node --check` passed syntax validation on all 41 Lambda `.mjs` files, yet importing `deleteReviewFunction/index.mjs` crashed immediately with `SyntaxError: Named export 'InvokeCommand' not found` from `@aws-sdk/client-dynamodb`.
2. `deleteReviewFunction`, `updateReviewFunction`, and `markReviewHelpfulFunction` called `GetCommand`, `UpdateCommand`, and `DeleteCommand` with `Key: { review_id }` alone.

## Root Cause
1. `deleteReviewFunction` imported `InvokeCommand` and `LambdaClient` from `@aws-sdk/client-dynamodb` instead of `@aws-sdk/client-lambda`. Syntax checks (`node --check`) parse ASTs without resolving module exports.
2. The `Reviews` DynamoDB table uses a composite primary key (`review_id` partition key + `created_at` sort key), so single-key `Get`/`Update`/`Delete` operations fail at runtime with `ValidationException`.

## Fix
1. Removed the invalid `@aws-sdk/client-dynamodb` named imports in `deleteReviewFunction`.
2. Added `backend/package.json` with the 6 `@aws-sdk/*` packages and created `backend/tests/smoke.test.mjs` to dynamically `import()` all 41 handlers.
3. Updated all 3 review handlers to `QueryCommand` on `review_id` first, read `created_at` from the returned item, and pass `{ review_id, created_at }` to `UpdateCommand` / `DeleteCommand`.

## Verification
- `node --test tests/smoke.test.mjs` initially failed `41 passed, 1 failed` on `deleteReviewFunction`, proving the smoke test catches ESM export errors.
- After the fix, all 50 backend tests (`42` smoke/discovery + `8` behavioral unit tests) pass in `893 ms`.
