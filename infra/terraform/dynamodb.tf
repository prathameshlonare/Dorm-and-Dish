locals {
  simple_tables = {
    Bookings       = "booking_id"
    ListingRatings = "item_id"
    Mess           = "mess_id"
    Rooms          = "room_id"
    UserProfiles   = "user_id"
    Users          = "user_id"
  }
}

resource "aws_dynamodb_table" "simple" {
  for_each     = local.simple_tables
  name         = "${var.project_name}-${var.environment}-${each.key}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = each.value

  attribute {
    name = each.value
    type = "S"
  }

  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = var.enable_pitr
  }
}

resource "aws_dynamodb_table" "reviews" {
  name         = "${var.project_name}-${var.environment}-Reviews"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "review_id"
  range_key    = "created_at"

  attribute {
    name = "review_id"
    type = "S"
  }

  attribute {
    name = "created_at"
    type = "S"
  }

  attribute {
    name = "item_id"
    type = "S"
  }

  global_secondary_index {
    name            = "item_id-index"
    hash_key        = "item_id"
    range_key       = "created_at"
    projection_type = "ALL"
  }

  server_side_encryption {
    enabled = true
  }

  point_in_time_recovery {
    enabled = var.enable_pitr
  }
}