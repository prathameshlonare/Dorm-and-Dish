import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

process.env.AWS_REGION = 'eu-north-1';
process.env.AWS_ACCESS_KEY_ID = 'test';
process.env.AWS_SECRET_ACCESS_KEY = 'test';
process.env.BUCKET_NAME = 'test-bucket';
process.env.USER_POOL_ID = 'eu-north-1_testpool';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const lambdaRoot = path.resolve(__dirname, '..', 'lambda');
const handlerDirs = fs
  .readdirSync(lambdaRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

test('discovers all 41 Lambda handler directories', () => {
  assert.equal(handlerDirs.length, 41);
});

for (const dir of handlerDirs) {
  test(`${dir}/index.mjs imports cleanly and exports handler()`, async () => {
    const filePath = path.join(lambdaRoot, dir, 'index.mjs');
    const mod = await import(pathToFileURL(filePath).href);
    assert.equal(typeof mod.handler, 'function');
  });
}
