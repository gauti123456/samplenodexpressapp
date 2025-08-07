# Sample Node Express App

A minimal Express.js application serving two public endpoints that return static HTML pages. Configured for local development and deployment on Fly.io.

## Stack
- Node.js + Express
- Static HTML pages (`index.html`, `helloworld.html`)
- Fly.io app configuration (`fly.toml`)

## Project Structure
```
/workspace
├─ index.js            # Express server
├─ index.html          # Root page served at GET /
├─ helloworld.html     # Page served at GET /helloworld
├─ package.json        # Project metadata and scripts
├─ fly.toml            # Fly.io deployment config
└─ README.md           # This documentation
```

## Getting Started

### Prerequisites
- Node.js 18+ (recommended)

### Install
```bash
npm install
```

### Run Locally
```bash
npm start
```
The server listens on port 5000. Visit:
- http://localhost:5000/
- http://localhost:5000/helloworld

Note: The server reads `PORT` from the environment when provided; locally it defaults to 5000.

## Public API

This app exposes two public HTTP GET endpoints that return HTML content.

### GET /
- **Description**: Returns the `index.html` page.
- **Response**: `text/html; charset=utf-8`
- **Status Codes**: `200` on success

Example:
```bash
curl -i http://localhost:5000/
```

### GET /helloworld
- **Description**: Returns the `helloworld.html` page.
- **Response**: `text/html; charset=utf-8`
- **Status Codes**: `200` on success

Example:
```bash
curl -i http://localhost:5000/helloworld
```

## Components

### Express Server (`index.js`)
- Initializes an Express app
- Routes:
  - `GET /` → serves `index.html`
  - `GET /helloworld` → serves `helloworld.html`
- Listens on port 5000

### HTML Pages
- `index.html`: Simple "Hello world" page with repeated headings
- `helloworld.html`: Single heading "Hello world page"

## Deployment (Fly.io)

This repository includes `fly.toml` configured for:
- Internal app port: 5000
- HTTP on ports 80 and 443

### Deploy Steps (once you have Fly CLI configured)
```bash
# Install flyctl if needed: https://fly.io/docs/hands-on/install-flyctl/
flyctl auth login
flyctl apps create samplenodexpressapp # or use your own app name
flyctl deploy
flyctl open
```

## Scripts
- `npm start`: Start the Express server (port 5000)

## OpenAPI Specification
A minimal OpenAPI spec is provided at `docs/openapi.yaml` describing the two GET endpoints.

## Notes
- No database, state, or middleware are used.
- CORS is not configured; pages are served as static HTML.
- To accept an environment-driven port (e.g., for some platforms), modify `index.js` to read from `process.env.PORT` with a fallback.