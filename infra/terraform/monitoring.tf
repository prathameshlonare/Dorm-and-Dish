resource "aws_cloudwatch_metric_alarm" "api_5xx" {
  alarm_name          = "${var.project_name}-${var.environment}-api-5xx"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "5XXError"
  namespace           = "AWS/ApiGateway"
  period              = 300
  statistic           = "Sum"
  threshold           = 1
  treat_missing_data  = "notBreaching"
  alarm_description   = "Triggers on API Gateway 5XX responses in ${var.environment}"

  dimensions = {
    ApiName = aws_api_gateway_rest_api.api.name
    Stage   = aws_api_gateway_stage.mvp.stage_name
  }
}

resource "aws_cloudwatch_metric_alarm" "critical_lambda_errors" {
  for_each = toset([
    "createBookingFunction",
    "confirmPaymentFunction",
    "updateBookingStatusFunction",
    "generateUploadUrlFunction",
    "deleteReviewFunction",
  ])

  alarm_name          = "${var.project_name}-${var.environment}-${each.key}-errors"
  comparison_operator = "GreaterThanOrEqualToThreshold"
  evaluation_periods  = 1
  metric_name         = "Errors"
  namespace           = "AWS/Lambda"
  period              = 300
  statistic           = "Sum"
  threshold           = 1
  treat_missing_data  = "notBreaching"
  alarm_description   = "Triggers on any Lambda invocation error in ${each.key}"

  dimensions = {
    FunctionName = aws_lambda_function.handlers[each.key].function_name
  }
}