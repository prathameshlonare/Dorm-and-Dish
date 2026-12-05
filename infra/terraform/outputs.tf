output "dynamodb_tables" {
  description = "Provisioned DynamoDB table names"
  value = merge(
    { for k, t in aws_dynamodb_table.simple : k => t.name },
    { Reviews = aws_dynamodb_table.reviews.name }
  )
}

output "s3_uploads_bucket" {
  description = "Private S3 uploads bucket name"
  value       = aws_s3_bucket.uploads.id
}

output "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  value       = aws_cognito_user_pool.users.id
}

output "cognito_app_client_id" {
  description = "Cognito web app client ID"
  value       = aws_cognito_user_pool_client.web.id
}

output "lambda_function_count" {
  description = "Total packaged Node.js Lambda functions"
  value       = length(aws_lambda_function.handlers) + 1
}

output "api_invoke_url" {
  description = "API Gateway stage invoke URL"
  value       = aws_api_gateway_stage.mvp.invoke_url
}