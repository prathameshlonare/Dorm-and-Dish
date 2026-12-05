# RCA-05: Terraform Cognito-Lambda Dependency Cycle & Wildcard IAM Cleanup

**Severity:** High (IaC Plan Blocker + Over-Permissive IAM)  
**Affected Files:** `infra/terraform/cognito.tf`, `infra/terraform/lambda_api.tf`, `infra/terraform/iam.tf`, `infra/terraform/outputs.tf`

## Symptom
1. Running `terraform validate` and `terraform plan` failed with `Error: Cycle: aws_cognito_user_pool.users, aws_lambda_function.handlers`.
2. The original IAM role (`StudentAccom_Lambda_Role`) attached AWS managed `AmazonDynamoDBFullAccess` and `AmazonS3FullAccess`, granting `*` permissions across the entire AWS account.

## Root Cause
1. `aws_cognito_user_pool.users` referenced `aws_lambda_function.handlers["addUserToDBOnConfirm"].arn` for its `PostConfirmation` trigger, while `aws_lambda_function.handlers` passed `USER_POOL_ID = aws_cognito_user_pool.users.id` in its environment block. Terraform tracks dependency edges at the whole `for_each` resource block level, so excluding one key with a ternary still created a cycle.
2. Managed full-access policies were attached during MVP setup instead of scoping ARNs.

## Fix
1. Extracted `addUserToDBOnConfirm` into its own `aws_lambda_function.cognito_post_confirm` resource without `USER_POOL_ID` (Cognito already passes `event.userPoolId` inside the trigger event), forming a strict DAG: `cognito_post_confirm` -> `users` -> `handlers` (40 Lambdas).
2. Replaced wildcard managed policies in `infra/terraform/iam.tf` with a scoped policy restricted to the 7 DynamoDB table ARNs (plus `Reviews/index/*`), the S3 uploads bucket, the Cognito User Pool ARN, and `calculateListingRatingFunction`.

## Verification
- `terraform fmt -check`, `terraform validate`, and `terraform plan -var="offline_plan=true"` pass locally (`Terraform v1.15.8`) and in GitHub Actions CI (`21s`), planning `167` AWS resources (`41` Lambdas, `7` DynamoDB tables).
