# RCA-01: Non-Atomic Room Booking Confirmation & Mess Availability Bug

**Severity:** High (Data Integrity / Double-Booking Risk)  
**Affected Files:** `backend/lambda/confirmPaymentFunction/index.mjs`, `backend/lambda/updateBookingStatusFunction/index.mjs`

## Symptom
Confirming payment on a room booking required updating two separate DynamoDB tables (`Bookings` status to `confirmed` and `Rooms` `availability` to `false`). If two students confirmed concurrently or if the second update failed, a booking could end up `paid` while the room remained available to book again. Additionally, `confirmPaymentFunction` set `availability = false` for `mess` listings even though mess subscriptions allow multiple students.

## Root Cause
1. Both handlers executed two sequential `UpdateCommand` calls without a DynamoDB transaction or conditional guard.
2. `updateBookingStatusFunction` wrapped the `Rooms` update in a `try/catch` block that logged the error and continued updating `Bookings` anyway.
3. `confirmPaymentFunction` updated `availability = false` unconditionally on `itemTableName` without checking `item_type === 'room'`.

## Fix
1. Replaced both multi-step writes with `TransactWriteCommand`:
   - Updates `Bookings` only if `status = approved_by_owner` (`ConditionExpression`).
   - When `item_type === 'room'`, updates `Rooms.availability = false` only if `availability = true OR attribute_not_exists(availability)` in the same atomic transaction.
2. Mapped `TransactionCanceledException` to HTTP `409 Conflict` so racing requests fail safely.

## Verification
Verified in `backend/tests/handlers.test.mjs` with mocked `DynamoDBDocumentClient.prototype.send`:
- Room payment confirmation dispatches a 2-item `TransactWriteCommand` (`Bookings` + `Rooms`).
- Concurrent conflict (`TransactionCanceledException`) returns HTTP `409`.
- Mess bookings skip the `Rooms` availability lock.
