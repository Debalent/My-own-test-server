'use strict';

const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Start server on an ephemeral port for tests
let server;
let baseUrl;

before(() => new Promise((resolve) => {
  const app = require('./server');
  server = app.listen(0, () => {
    baseUrl = `http://localhost:${server.address().port}`;
    resolve();
  });
}));

after(() => new Promise((resolve) => {
  server.close(resolve);
}));

function get(path) {
  return fetch(`${baseUrl}${path}`);
}

function post(path, body) {
  return fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// ── Health ───────────────────────────────────────────────────────────────────
describe('/health', () => {
  test('returns 200 with status ok', async () => {
    const res = await get('/health');
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.ok(data.timestamp);
  });
});

// ── Echo ─────────────────────────────────────────────────────────────────────
describe('/echo', () => {
  test('reflects GET request', async () => {
    const res = await get('/echo?foo=bar');
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.method, 'GET');
    assert.equal(data.query.foo, 'bar');
  });

  test('reflects POST body', async () => {
    const res = await post('/echo', { hello: 'world' });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.method, 'POST');
    assert.equal(data.body.hello, 'world');
  });
});

// ── HTTP method playground ────────────────────────────────────────────────────
describe('/api/test', () => {
  for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
    test(`accepts ${method}`, async () => {
      const res = await fetch(`${baseUrl}/api/test`, { method });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.method, method);
    });
  }
});

// ── Status codes ──────────────────────────────────────────────────────────────
describe('/status/:code', () => {
  test('returns 201', async () => {
    const res = await get('/status/201');
    assert.equal(res.status, 201);
  });

  test('returns 404', async () => {
    const res = await get('/status/404');
    assert.equal(res.status, 404);
  });

  test('returns 400 for invalid code', async () => {
    const res = await get('/status/999');
    assert.equal(res.status, 400);
  });
});

// ── Delay ─────────────────────────────────────────────────────────────────────
describe('/delay/:ms', () => {
  test('responds after a short delay', async () => {
    const start = Date.now();
    const res = await get('/delay/50');
    const elapsed = Date.now() - start;
    assert.equal(res.status, 200);
    assert.ok(elapsed >= 40, `Expected at least 40ms, got ${elapsed}ms`);
    const data = await res.json();
    assert.equal(data.actual, 50);
  });

  test('returns 400 for negative delay', async () => {
    const res = await get('/delay/-1');
    assert.equal(res.status, 400);
  });
});

// ── Mock data ─────────────────────────────────────────────────────────────────
describe('/mock/users', () => {
  test('returns a list of users', async () => {
    const res = await get('/mock/users');
    assert.equal(res.status, 200);
    const users = await res.json();
    assert.ok(Array.isArray(users));
    assert.ok(users.length > 0);
  });

  test('returns a single user by id', async () => {
    const res = await get('/mock/users/1');
    assert.equal(res.status, 200);
    const user = await res.json();
    assert.equal(user.id, 1);
  });

  test('returns 404 for unknown user', async () => {
    const res = await get('/mock/users/999');
    assert.equal(res.status, 404);
  });
});

describe('/mock/posts', () => {
  test('returns a list of posts', async () => {
    const res = await get('/mock/posts');
    assert.equal(res.status, 200);
    const posts = await res.json();
    assert.ok(Array.isArray(posts));
    assert.ok(posts.length > 0);
  });
});

// ── CORS ──────────────────────────────────────────────────────────────────────
describe('CORS headers', () => {
  test('includes Access-Control-Allow-Origin header', async () => {
    const res = await get('/health');
    assert.ok(
      res.headers.get('access-control-allow-origin'),
      'Expected CORS header to be present',
    );
  });
});

// ── 404 fallback ──────────────────────────────────────────────────────────────
describe('404 fallback', () => {
  test('returns 404 with available endpoints', async () => {
    const res = await get('/this-does-not-exist');
    assert.equal(res.status, 404);
    const data = await res.json();
    assert.ok(Array.isArray(data.availableEndpoints));
  });
});
