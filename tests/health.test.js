import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';

describe('Health and API Foundation', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/v1/health returns a consistent envelope with service and database status', async () => {
    const response = await fetch(`${baseUrl}/api/v1/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.service, 'devplatform-server');
    assert.ok(['healthy', 'degraded'].includes(body.data.status));
    assert.ok(
      ['connected', 'disconnected', 'connecting', 'disconnecting', 'unknown'].includes(
        body.data.database.status
      )
    );
  });

  it('GET /api/v1/health?verbose=invalid returns 400 validation error', async () => {
    const response = await fetch(`${baseUrl}/api/v1/health?verbose=invalid`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
  });

  it('GET /api/v1/nonexistent returns 404 structured error', async () => {
    const response = await fetch(`${baseUrl}/api/v1/nonexistent`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'ROUTE_NOT_FOUND');
  });
});
