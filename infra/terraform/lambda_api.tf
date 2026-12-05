locals {
  lambda_files = fileset("${path.module}/../../backend/lambda", "*/index.mjs")
  lambda_names = toset([for f in local.lambda_files : dirname(f) if dirname(f) != "addUserToDBOnConfirm"])

  lambda_timeouts = {
    deleteMessFunction = 30
    deleteRoomFunction = 30
  }

  base_lambda_env = {
    BOOKINGS_TABLE        = aws_dynamodb_table.simple["Bookings"].name
    ROOMS_TABLE           = aws_dynamodb_table.simple["Rooms"].name
    MESS_TABLE            = aws_dynamodb_table.simple["Mess"].name
    USERS_TABLE           = aws_dynamodb_table.simple["Users"].name
    USER_PROFILES_TABLE   = aws_dynamodb_table.simple["UserProfiles"].name
    LISTING_RATINGS_TABLE = aws_dynamodb_table.simple["ListingRatings"].name
    REVIEWS_TABLE         = aws_dynamodb_table.reviews.name
    BUCKET_NAME           = aws_s3_bucket.uploads.id
    ALLOWED_ORIGIN        = var.allowed_origins[0]
  }

  top_resources = toset([
    "rooms",
    "mess",
    "bookings",
    "reviews",
    "uploads",
    "recommendations",
    "admin",
  ])

  child_resources = {
    "rooms/{roomId}"       = { parent = "rooms", part = "{roomId}" }
    "mess/{messId}"        = { parent = "mess", part = "{messId}" }
    "bookings/{bookingId}" = { parent = "bookings", part = "{bookingId}" }
    "reviews/{reviewId}"   = { parent = "reviews", part = "{reviewId}" }
    "admin/stats"          = { parent = "admin", part = "stats" }
  }

  api_routes = {
    "GET /rooms"                 = { resource = "rooms", method = "GET", lambda = "listRoomsFunction", auth = false }
    "POST /rooms"                = { resource = "rooms", method = "POST", lambda = "createRoomFunction", auth = true }
    "DELETE /rooms/{roomId}"     = { resource = "rooms/{roomId}", method = "DELETE", lambda = "deleteRoomFunction", auth = true }
    "GET /mess"                  = { resource = "mess", method = "GET", lambda = "listMessFunction", auth = false }
    "POST /mess"                 = { resource = "mess", method = "POST", lambda = "createMessFunction", auth = true }
    "DELETE /mess/{messId}"      = { resource = "mess/{messId}", method = "DELETE", lambda = "deleteMessFunction", auth = true }
    "POST /bookings"             = { resource = "bookings", method = "POST", lambda = "createBookingFunction", auth = true }
    "PUT /bookings/{bookingId}"  = { resource = "bookings/{bookingId}", method = "PUT", lambda = "updateBookingStatusFunction", auth = true }
    "POST /reviews"              = { resource = "reviews", method = "POST", lambda = "createReviewFunction", auth = true }
    "PUT /reviews/{reviewId}"    = { resource = "reviews/{reviewId}", method = "PUT", lambda = "updateReviewFunction", auth = true }
    "DELETE /reviews/{reviewId}" = { resource = "reviews/{reviewId}", method = "DELETE", lambda = "deleteReviewFunction", auth = true }
    "POST /uploads"              = { resource = "uploads", method = "POST", lambda = "generateUploadUrlFunction", auth = true }
    "GET /recommendations"       = { resource = "recommendations", method = "GET", lambda = "recommendationsFunction", auth = false }
    "GET /admin/stats"           = { resource = "admin/stats", method = "GET", lambda = "getAdminStatsFunction", auth = true }
  }
}

data "archive_file" "lambda_zip" {
  for_each    = local.lambda_names
  type        = "zip"
  source_file = "${path.module}/../../backend/lambda/${each.key}/index.mjs"
  output_path = "${path.module}/.build/${each.key}.zip"
}

resource "aws_cloudwatch_log_group" "lambda" {
  for_each          = local.lambda_names
  name              = "/aws/lambda/${var.project_name}-${var.environment}-${each.key}"
  retention_in_days = var.log_retention_days
}

resource "aws_lambda_function" "handlers" {
  for_each         = local.lambda_names
  function_name    = "${var.project_name}-${var.environment}-${each.key}"
  role             = aws_iam_role.lambda_exec.arn
  handler          = "index.handler"
  runtime          = var.lambda_runtime
  memory_size      = 128
  timeout          = lookup(local.lambda_timeouts, each.key, 3)
  filename         = data.archive_file.lambda_zip[each.key].output_path
  source_code_hash = data.archive_file.lambda_zip[each.key].output_base64sha256

  environment {
    variables = merge(local.base_lambda_env, {
      USER_POOL_ID = aws_cognito_user_pool.users.id
    })
  }

  depends_on = [aws_cloudwatch_log_group.lambda]
}

data "archive_file" "cognito_post_confirm_zip" {
  type        = "zip"
  source_file = "${path.module}/../../backend/lambda/addUserToDBOnConfirm/index.mjs"
  output_path = "${path.module}/.build/addUserToDBOnConfirm.zip"
}

resource "aws_cloudwatch_log_group" "cognito_post_confirm" {
  name              = "/aws/lambda/${var.project_name}-${var.environment}-addUserToDBOnConfirm"
  retention_in_days = var.log_retention_days
}

resource "aws_lambda_function" "cognito_post_confirm" {
  function_name    = "${var.project_name}-${var.environment}-addUserToDBOnConfirm"
  role             = aws_iam_role.lambda_exec.arn
  handler          = "index.handler"
  runtime          = var.lambda_runtime
  memory_size      = 128
  timeout          = 3
  filename         = data.archive_file.cognito_post_confirm_zip.output_path
  source_code_hash = data.archive_file.cognito_post_confirm_zip.output_base64sha256

  environment {
    variables = local.base_lambda_env
  }

  depends_on = [aws_cloudwatch_log_group.cognito_post_confirm]
}

resource "aws_lambda_permission" "cognito_post_confirm" {
  statement_id  = "AllowCognitoPostConfirmation"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.cognito_post_confirm.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = aws_cognito_user_pool.users.arn
}

resource "aws_api_gateway_rest_api" "api" {
  name = "${var.project_name}-${var.environment}-api"

  endpoint_configuration {
    types = ["REGIONAL"]
  }
}

resource "aws_api_gateway_authorizer" "cognito" {
  name          = "CognitoAuthorizer"
  rest_api_id   = aws_api_gateway_rest_api.api.id
  type          = "COGNITO_USER_POOLS"
  provider_arns = [aws_cognito_user_pool.users.arn]
}

resource "aws_api_gateway_resource" "top" {
  for_each    = local.top_resources
  rest_api_id = aws_api_gateway_rest_api.api.id
  parent_id   = aws_api_gateway_rest_api.api.root_resource_id
  path_part   = each.key
}

resource "aws_api_gateway_resource" "child" {
  for_each    = local.child_resources
  rest_api_id = aws_api_gateway_rest_api.api.id
  parent_id   = aws_api_gateway_resource.top[each.value.parent].id
  path_part   = each.value.part
}

locals {
  all_api_resources = merge(
    { for k, r in aws_api_gateway_resource.top : k => r.id },
    { for k, r in aws_api_gateway_resource.child : k => r.id }
  )
}

resource "aws_api_gateway_method" "routes" {
  for_each      = local.api_routes
  rest_api_id   = aws_api_gateway_rest_api.api.id
  resource_id   = local.all_api_resources[each.value.resource]
  http_method   = each.value.method
  authorization = each.value.auth ? "COGNITO_USER_POOLS" : "NONE"
  authorizer_id = each.value.auth ? aws_api_gateway_authorizer.cognito.id : null
}

resource "aws_api_gateway_integration" "routes" {
  for_each                = local.api_routes
  rest_api_id             = aws_api_gateway_rest_api.api.id
  resource_id             = local.all_api_resources[each.value.resource]
  http_method             = aws_api_gateway_method.routes[each.key].http_method
  integration_http_method = "POST"
  type                    = "AWS_PROXY"
  uri                     = aws_lambda_function.handlers[each.value.lambda].invoke_arn
}

resource "aws_lambda_permission" "apigw" {
  for_each      = toset(distinct([for r in values(local.api_routes) : r.lambda]))
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.handlers[each.key].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.api.execution_arn}/*/*"
}

resource "aws_api_gateway_deployment" "mvp" {
  rest_api_id = aws_api_gateway_rest_api.api.id

  triggers = {
    redeployment = sha1(jsonencode(local.api_routes))
  }

  lifecycle {
    create_before_destroy = true
  }

  depends_on = [aws_api_gateway_integration.routes]
}

resource "aws_api_gateway_stage" "mvp" {
  deployment_id = aws_api_gateway_deployment.mvp.id
  rest_api_id   = aws_api_gateway_rest_api.api.id
  stage_name    = var.environment
}