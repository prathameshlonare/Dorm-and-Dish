import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { mock } from 'node:test';
import { DynamoDBDocumentClient, PutCommand, TransactWriteCommand, DeleteCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { LambdaClient } from '@aws-sdk/client-lambda';

process.env.AWS_REGION = 'eu-north-1';
process.env.AWS_ACCESS_KEY_ID = 'test';
process.env.AWS_SECRET_ACCESS_KEY = 'test';
process.env.BUCKET_NAME = 'dorm-dish-uploads-test';

const { handler: generateUploadUrl } = await import('../lambda/generateUploadUrlFunction/index.mjs');
const { handler: createBooking } = await import('../lambda/createBookingFunction/index.mjs');
const { handler: confirmPayment } = await import('../lambda/confirmPaymentFunction/index.mjs');
const { handler: updateBookingStatus } = await import('../lambda/updateBookingStatusFunction/index.mjs');
const { handler: deleteReview } = await import('../lambda/deleteReviewFunction/index.mjs');

afterEach(() => {
  mock.restoreAll();
});

test('generateUploadUrl returns 401 when unauthenticated', async () => {
  const res = await generateUploadUrl({
    httpMethod: 'POST',
    requestContext: {},
    body: JSON.stringify({ fileType: 'image/png', itemType: 'rooms' }),
  });
  assert.equal(res.statusCode, 401);
});

test('generateUploadUrl rejects invalid itemType and SVG uploads with 400', async () => {
  const authed = { authorizer: { claims: { sub: 'owner-1' } } };

  const badPrefix = await generateUploadUrl({
    httpMethod: 'POST',
    requestContext: authed,
    body: JSON.stringify({ fileType: 'image/png', itemType: '../secrets' }),
  });
  assert.equal(badPrefix.statusCode, 400);

  const svgAttempt = await generateUploadUrl({
    httpMethod: 'POST',
    requestContext: authed,
    body: JSON.stringify({ fileType: 'image/svg+xml', itemType: 'rooms' }),
  });
  assert.equal(svgAttempt.statusCode, 400);
});

test('generateUploadUrl generates presigned S3 PUT URL and safe CORS headers', async () => {
  const res = await generateUploadUrl({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: { sub: 'owner-1' } } },
    body: JSON.stringify({ fileType: 'image/png', itemType: 'rooms' }),
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.headers['Access-Control-Allow-Origin'], '*');
  assert.equal(res.headers['Access-Control-Allow-Credentials'], undefined);

  const payload = JSON.parse(res.body);
  assert.match(payload.uploadUrl, /X-Amz-Expires=600/);
  assert.match(payload.imageUrl, /^https:\/\/dorm-dish-uploads-test\.s3\.eu-north-1\.amazonaws\.com\/rooms\/.*\.png$/);
});

test('createBooking rejects non-students with 403 and sets room=pending vs mess=confirmed', async () => {
  const sentCommands = [];
  mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    sentCommands.push(cmd);
    return {};
  });

  const ownerRes = await createBooking({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: { sub: 'owner-1', 'custom:role': 'owner', 'cognito:groups': ['owner'] } } },
    body: JSON.stringify({ itemId: 'd1', itemType: 'room', startDate: '2026-12-10' }),
  });
  assert.equal(ownerRes.statusCode, 403);
  assert.equal(sentCommands.length, 0);

  const studentClaims = { sub: 'stu-1', 'custom:role': 'student', 'cognito:groups': ['student'] };
  const roomRes = await createBooking({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: studentClaims } },
    body: JSON.stringify({ itemId: 'd1', itemType: 'room', startDate: '2026-12-10' }),
  });
  assert.equal(roomRes.statusCode, 201);
  assert.equal(JSON.parse(roomRes.body).status, 'pending');

  const messRes = await createBooking({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: studentClaims } },
    body: JSON.stringify({ itemId: 'm1', itemType: 'mess', startDate: '2026-12-10' }),
  });
  assert.equal(messRes.statusCode, 201);
  assert.equal(JSON.parse(messRes.body).status, 'confirmed');
  assert.ok(sentCommands[0] instanceof PutCommand);
});

test('confirmPayment uses atomic TransactWriteCommand for rooms and leaves mess availability untouched', async () => {
  let lastTransact = null;
  mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    if (cmd.constructor.name === 'GetCommand' && cmd.input.TableName === 'Bookings') {
      return {
        Item: {
          booking_id: 'bk-1',
          user_id: 'stu-1',
          item_id: 'room-1',
          item_type: 'room',
          status: 'approved_by_owner',
          expiryTime: new Date(Date.now() + 3600_000).toISOString(),
        },
      };
    }
    if (cmd instanceof TransactWriteCommand) {
      lastTransact = cmd.input.TransactItems;
      return {};
    }
    if (cmd.constructor.name === 'GetCommand' && cmd.input.TableName === 'Rooms') {
      return { Item: { room_id: 'room-1', title: 'Sunrise Hostel' } };
    }
    return {};
  });

  const res = await confirmPayment({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: { sub: 'stu-1' } } },
    body: JSON.stringify({ bookingId: 'bk-1', paymentMethod: 'upi' }),
  });

  assert.equal(res.statusCode, 200);
  assert.equal(lastTransact.length, 2);
  assert.equal(lastTransact[0].Update.TableName, 'Bookings');
  assert.equal(lastTransact[1].Update.TableName, 'Rooms');
});

test('confirmPayment returns 409 on TransactionCanceledException (concurrent double-booking)', async () => {
  mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    if (cmd.constructor.name === 'GetCommand') {
      return {
        Item: {
          booking_id: 'bk-1',
          user_id: 'stu-1',
          item_id: 'room-1',
          item_type: 'room',
          status: 'approved_by_owner',
        },
      };
    }
    if (cmd instanceof TransactWriteCommand) {
      const err = new Error('Transaction cancelled');
      err.name = 'TransactionCanceledException';
      throw err;
    }
    return {};
  });

  const res = await confirmPayment({
    httpMethod: 'POST',
    requestContext: { authorizer: { claims: { sub: 'stu-1' } } },
    body: JSON.stringify({ bookingId: 'bk-1' }),
  });

  assert.equal(res.statusCode, 409);
});

test('updateBookingStatus enforces owner check and atomic room confirmation', async () => {
  let transactCaptured = null;
  mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    if (cmd.constructor.name === 'GetCommand' && cmd.input.TableName === 'Bookings') {
      return {
        Item: { booking_id: 'bk-2', user_id: 'stu-1', item_id: 'room-2', item_type: 'room', status: 'approved_by_owner' },
      };
    }
    if (cmd.constructor.name === 'GetCommand' && cmd.input.TableName === 'Rooms') {
      return { Item: { room_id: 'room-2', owner_id: 'owner-1' } };
    }
    if (cmd instanceof TransactWriteCommand) {
      transactCaptured = cmd.input.TransactItems;
      return {};
    }
    return {};
  });

  const wrongOwner = await updateBookingStatus({
    httpMethod: 'PUT',
    pathParameters: { bookingId: 'bk-2' },
    requestContext: { authorizer: { claims: { sub: 'intruder' } } },
    body: JSON.stringify({ newStatus: 'approved_by_owner' }),
  });
  assert.equal(wrongOwner.statusCode, 403);

  const confirmRes = await updateBookingStatus({
    httpMethod: 'PUT',
    pathParameters: { bookingId: 'bk-2' },
    requestContext: { authorizer: { claims: { sub: 'stu-1' } } },
    body: JSON.stringify({ newStatus: 'confirmed' }),
  });
  assert.equal(confirmRes.statusCode, 200);
  assert.equal(transactCaptured.length, 2);
});

test('deleteReview queries composite key (review_id + created_at) and triggers recalculation', async () => {
  let deletedKey = null;
  let invokedPayload = null;

  mock.method(DynamoDBDocumentClient.prototype, 'send', async (cmd) => {
    if (cmd instanceof QueryCommand) {
      return {
        Items: [{ review_id: 'REV#bk-1', created_at: '2026-04-10T10:00:00.000Z', user_id: 'stu-1', item_id: 'room-1' }],
      };
    }
    if (cmd instanceof DeleteCommand) {
      deletedKey = cmd.input.Key;
      return {};
    }
    return {};
  });

  mock.method(LambdaClient.prototype, 'send', async (cmd) => {
    invokedPayload = JSON.parse(cmd.input.Payload);
    return {};
  });

  const res = await deleteReview({
    httpMethod: 'DELETE',
    pathParameters: { reviewId: 'REV#bk-1' },
    requestContext: { authorizer: { claims: { sub: 'stu-1', 'cognito:groups': ['student'] } } },
  });

  assert.equal(res.statusCode, 200);
  assert.deepEqual(deletedKey, { review_id: 'REV#bk-1', created_at: '2026-04-10T10:00:00.000Z' });
  assert.deepEqual(invokedPayload, { item_id: 'room-1' });
});
