import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { User } from '../src/modules/auth/user.model.js';

const extractCookieMap = (response) => {
  const setCookies = response.headers.getSetCookie?.() || [];
  const map = {};
  for (const raw of setCookies) {
    const [pair] = raw.split(';');
    const eqIndex = pair.indexOf('=');
    if (eqIndex > 0) {
      map[pair.slice(0, eqIndex)] = pair.slice(eqIndex + 1);
    }
  }
  return map;
};

describe('Authentication System API', () => {
  let server;
  let baseUrl;
  let csrfCookie;
  let csrfToken;

  before(async () => {
    await mongoose.connect('mongodb://127.0.0.1:27017/devplatform_test', {
      serverSelectionTimeoutMS: 5000,
    });
    await User.deleteMany({});
    await User.syncIndexes();

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const csrfRes = await fetch(`${baseUrl}/api/v1/auth/csrf`);
    const csrfBody = await csrfRes.json();
    const cookies = extractCookieMap(csrfRes);
    csrfToken = csrfBody.data.csrfToken;
    csrfCookie = `${env.csrfCookieName}=${cookies[env.csrfCookieName]}`;
  });

  after(async () => {
    await User.deleteMany({});
    await mongoose.disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('registers a new user with hashed password and HTTP-only session cookie', async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Mohd Musrat',
        username: 'musrat_dev',
        email: 'musrat@example.com',
        password: 'Password123',
      }),
    });

    const body = await res.json();
    const cookies = extractCookieMap(res);

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.user.email, 'musrat@example.com');
    assert.equal(body.data.user.username, 'musrat_dev');
    assert.equal(body.data.user.passwordHash, undefined);
    assert.ok(cookies[env.cookieName]);
  });

  it('prevents duplicate registration by email or username', async () => {
    const dupEmailRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Other User',
        username: 'other_user',
        email: 'musrat@example.com',
        password: 'Password123',
      }),
    });

    assert.equal(dupEmailRes.status, 409);

    const dupUsernameRes = await fetch(`${baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        name: 'Other User',
        username: 'musrat_dev',
        email: 'other@example.com',
        password: 'Password123',
      }),
    });

    assert.equal(dupUsernameRes.status, 409);
  });

  it('rejects invalid login credentials', async () => {
    const res = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        identifier: 'musrat@example.com',
        password: 'WrongPassword1',
      }),
    });

    assert.equal(res.status, 401);
  });

  it('logs in via email or username, accesses /me, rejects missing CSRF, and invalidates session on logout', async () => {
    const loginRes = await fetch(`${baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: csrfCookie,
        'X-CSRF-Token': csrfToken,
      },
      body: JSON.stringify({
        identifier: 'musrat_dev',
        password: 'Password123',
      }),
    });

    assert.equal(loginRes.status, 200);
    const loginCookies = extractCookieMap(loginRes);
    const sessionCookie = `${env.cookieName}=${loginCookies[env.cookieName]}`;

    // Protected endpoint with valid session
    const meRes = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: sessionCookie },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.data.user.username, 'musrat_dev');

    // Protected endpoint without session
    const unauthRes = await fetch(`${baseUrl}/api/v1/auth/me`);
    assert.equal(unauthRes.status, 401);

    // Logout without CSRF token is blocked
    const noCsrfLogout = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { Cookie: `${sessionCookie}; ${csrfCookie}` },
    });
    assert.equal(noCsrfLogout.status, 403);

    // Valid logout invalidates session
    const logoutRes = await fetch(`${baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        Cookie: `${sessionCookie}; ${csrfCookie}`,
        'X-CSRF-Token': csrfToken,
      },
    });
    assert.equal(logoutRes.status, 200);

    // Old session cookie is now rejected because tokenVersion incremented
    const afterLogoutMe = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: sessionCookie },
    });
    assert.equal(afterLogoutMe.status, 401);
  });

  it('rejects expired JWT sessions', async () => {
    const expiredToken = jwt.sign(
      { sub: new mongoose.Types.ObjectId().toString(), tokenVersion: 0 },
      env.jwtSecret,
      { expiresIn: -10 }
    );

    const res = await fetch(`${baseUrl}/api/v1/auth/me`, {
      headers: { Cookie: `${env.cookieName}=${expiredToken}` },
    });

    const body = await res.json();
    assert.equal(res.status, 401);
    assert.equal(body.error.code, 'SESSION_EXPIRED');
  });
});
