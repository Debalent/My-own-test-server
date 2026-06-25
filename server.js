'use strict';

const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_DELAY_MS = 30_000;

// ── Static mock data ──────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: 1, name: 'Alice', email: 'alice@example.com' },
  { id: 2, name: 'Bob', email: 'bob@example.com' },
  { id: 3, name: 'Charlie', email: 'charlie@example.com' },
];

// CORS – allow any origin so GitHub Pages frontends can connect
app.use(cors());

// Parse JSON and URL-encoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── Echo – reflect the full request back to the caller ────────────────────────
app.all('/echo', (req, res) => {
  res.json({
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    query: req.query,
    body: req.body,
    timestamp: new Date().toISOString(),
  });
});

// ── HTTP method playground ─────────────────────────────────────────────────────
// Accepts every standard method and returns a description of the request.
['get', 'post', 'put', 'patch', 'delete'].forEach((method) => {
  app[method]('/api/test', (req, res) => {
    res.json({
      method: req.method,
      query: req.query,
      body: req.body,
      headers: req.headers,
      message: `${req.method} request received`,
    });
  });
});

// ── Respond with a custom HTTP status code ────────────────────────────────────
app.all('/status/:code', (req, res) => {
  const code = parseInt(req.params.code, 10);
  if (isNaN(code) || code < 100 || code > 599) {
    return res.status(400).json({ error: 'Invalid status code. Use a value between 100 and 599.' });
  }
  res.status(code).json({
    status: code,
    message: `Responding with HTTP ${code}`,
  });
});

// ── Delayed response ──────────────────────────────────────────────────────────
app.all('/delay/:ms', (req, res) => {
  const ms = parseInt(req.params.ms, 10);
  if (isNaN(ms) || ms < 0) {
    return res.status(400).json({ error: 'Delay must be a non-negative integer (milliseconds).' });
  }
  // Cap to MAX_DELAY_MS to prevent resource exhaustion
  const delay = Math.min(ms, MAX_DELAY_MS);
  setTimeout(() => {
    res.json({
      requested: ms,
      actual: delay,
      message: `Response delayed by ${delay} ms`,
    });
  }, delay);
});

// ── Mock data endpoints ───────────────────────────────────────────────────────
app.get('/mock/users', (req, res) => {
  res.json(MOCK_USERS);
});

app.get('/mock/users/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const user = MOCK_USERS.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

app.get('/mock/posts', (req, res) => {
  res.json([
    { id: 1, title: 'Hello World', body: 'My first post', userId: 1 },
    { id: 2, title: 'Testing APIs', body: 'How to test REST APIs', userId: 2 },
    { id: 3, title: 'GitHub Pages', body: 'Hosting frontends for free', userId: 1 },
  ]);
});

// ── Request inspector ─────────────────────────────────────────────────────────
app.all('/inspect', (req, res) => {
  res.json({
    method: req.method,
    path: req.path,
    query: req.query,
    headers: req.headers,
    body: req.body,
    ip: req.ip,
    protocol: req.protocol,
    hostname: req.hostname,
  });
});

// ── 404 fallback ──────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    availableEndpoints: [
      'GET  /health',
      'ALL  /echo',
      'GET  /api/test',
      'POST /api/test',
      'PUT  /api/test',
      'PATCH /api/test',
      'DELETE /api/test',
      'ALL  /status/:code',
      'ALL  /delay/:ms',
      'GET  /mock/users',
      'GET  /mock/users/:id',
      'GET  /mock/posts',
      'ALL  /inspect',
    ],
  });
});

// ── Start ─────────────────────────────────────────────────────────────────────
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Test server running on port ${PORT}`);
  });
}

module.exports = app;
