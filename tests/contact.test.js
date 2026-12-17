import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { ContactMessage } from '../src/modules/contact/contact.model.js';

describe('Contact API', () => {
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

  it('POST /api/v1/contact returns 400 with fieldErrors for invalid input', async () => {
    const response = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'not-an-email',
        subject: 'Hi',
        message: 'Too short',
      }),
    });

    const body = await response.json();
    assert.equal(response.status, 400);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'VALIDATION_ERROR');
    assert.ok(body.error.details.fieldErrors.name);
    assert.ok(body.error.details.fieldErrors.email);
    assert.ok(body.error.details.fieldErrors.subject);
    assert.ok(body.error.details.fieldErrors.message);
  });

  it('POST /api/v1/contact returns 503 when database is disconnected', async () => {
    const response = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Mohd Musrat',
        email: 'musrat@example.com',
        subject: 'Portfolio Inquiry',
        message: 'Hello, I would like to collaborate on a MERN project.',
      }),
    });

    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
  });

  it('ContactMessage model validates required schema fields', () => {
    const doc = new ContactMessage({
      name: 'Mohd Musrat',
      email: 'musrat@example.com',
      subject: 'Hello',
      message: 'This is a valid test message with enough length.',
    });

    const validationError = doc.validateSync();
    assert.equal(validationError, undefined);
  });
});
