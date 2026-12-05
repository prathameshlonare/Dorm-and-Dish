variable "aws_region" {
  description = "AWS region matching the original eu-north-1 deployment"
  type        = string
  default     = "eu-north-1"
}

variable "project_name" {
  description = "Project prefix for AWS resource naming"
  type        = string
  default     = "dorm-and-dish"
}

variable "environment" {
  description = "Deployment environment / API stage name"
  type        = string
  default     = "mvp"
}

variable "offline_plan" {
  description = "Skip AWS credential/STS checks for zero-cost CI and local plan verification"
  type        = bool
  default     = false
}

variable "allowed_origins" {
  description = "Allowed frontend origins for S3 and API CORS"
  type        = list(string)
  default     = ["https://prathameshlonare.me", "http://localhost:3000"]
}

variable "enable_pitr" {
  description = "Enable DynamoDB Point-in-Time Recovery (extra AWS cost when enabled)"
  type        = bool
  default     = false
}

variable "lambda_runtime" {
  description = "Standardized Node.js runtime across all 41 Lambda functions"
  type        = string
  default     = "nodejs22.x"
}

variable "log_retention_days" {
  description = "CloudWatch Logs retention window for Lambda log groups"
  type        = number
  default     = 14
}