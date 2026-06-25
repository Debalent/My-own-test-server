# My-own-test-server

A lightweight backend testing server built with Node.js and Express. Designed to be used alongside a GitHub Pages frontend to test apps, websites, and platforms.

## Features

| Endpoint | Method(s) | Description |
|---|---|---|
| `/health` | GET | Server health check |
| `/echo` | ALL | Reflects the full request back (method, headers, query, body) |
| `/api/test` | GET, POST, PUT, PATCH, DELETE | HTTP method playground |
| `/status/:code` | ALL | Respond with any HTTP status code (100–599) |
| `/delay/:ms` | ALL | Respond after a configurable delay (up to 30 seconds) |
| `/mock/users` | GET | List of mock users |
| `/mock/users/:id` | GET | Single mock user by ID |
| `/mock/posts` | GET | List of mock posts |
| `/inspect` | ALL | Full request inspector (method, headers, body, IP, …) |

CORS is enabled for all origins so GitHub Pages frontends can call the server without extra configuration.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later

### Install

```bash
npm install
```

### Run

```bash
# production
npm start

# development (auto-restarts on file change)
npm run dev
```

The server listens on port **3000** by default. Override with the `PORT` environment variable:

```bash
PORT=8080 npm start
```

### Test

```bash
npm test
```

## Usage examples

```bash
# Health check
curl http://localhost:3000/health

# Echo a POST request
curl -X POST http://localhost:3000/echo \
  -H "Content-Type: application/json" \
  -d '{"hello":"world"}'

# Simulate a 404 response
curl http://localhost:3000/status/404

# Add a 500 ms artificial delay
curl http://localhost:3000/delay/500

# Fetch mock users
curl http://localhost:3000/mock/users

# Inspect request details
curl http://localhost:3000/inspect?foo=bar
```

## Using with a GitHub Pages frontend

Point your frontend's API base URL at the deployed server (or at `http://localhost:3000` during local development). Because CORS is open, `fetch` calls from any origin will work without preflight issues.

```js
const BASE = 'https://your-server.example.com';

// Example: echo a payload
const res = await fetch(`${BASE}/echo`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ test: 'data' }),
});
const data = await res.json();
console.log(data);
```
