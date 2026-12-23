# Developer Portfolio & Tools Platform

A modular MERN (MongoDB, Express.js, React, Node.js) platform built for a personal developer portfolio, developer productivity tools, standalone mini-products, and user dashboards.

## Phase 1: Project Foundation

This repository establishes the core architecture and development environment:

- **Monorepo Layout:** Independent `client/` (React + Vite) and `server/` (Express + Mongoose) npm projects.
- **Backend (`server/`):** Express v4 API with Helmet security headers, CORS, centralized error handling, standardized API response envelopes, validated environment configuration, and Mongoose database connectivity.
- **Frontend (`client/`):** React + Vite + Tailwind CSS v4 + React Router + Lucide React + Framer Motion with light/dark theme support and a live system connectivity view.
- **Code Quality:** ESLint (flat config) and Prettier configured across both projects, with automated unit/integration tests.

## Directory Structure

```text
.
├── AGENT.md                  # Engineering rules and workflow
├── README.md                 # Project setup and overview
├── docs/
│   └── architecture.md       # Architectural decisions and conventions
├── client/                   # React + Vite frontend
│   ├── src/
│   │   ├── app/              # App root, router, and providers
│   │   ├── features/         # Isolated feature modules (e.g., foundation)
│   │   └── shared/           # Shared UI components, layout, and API client
│   └── tests/                # Frontend component tests (Vitest)
└── server/                   # Node.js + Express + Mongoose backend
    ├── src/
    │   ├── config/           # Environment and MongoDB configuration
    │   ├── modules/          # Feature modules (routes, controllers, services, validation)
    │   └── shared/           # Shared errors, middleware, and response helpers
    └── tests/                # Backend API tests (node:test)
```

## Prerequisites

- Node.js `v20+` (verified on `v22.21.1`)
- npm `v10+`
- MongoDB (local `mongod` or MongoDB Atlas URI)

## Environment Configuration

Copy the example environment files if needed (default local `.env` files are already created and gitignored):

- `server/.env` (from `server/.env.example`):
  - `PORT=5000`
  - `NODE_ENV=development`
  - `MONGODB_URI=mongodb://127.0.0.1:27017/devplatform`
  - `CLIENT_URL=http://localhost:5173`
- `client/.env` (from `client/.env.example`):
  - `VITE_API_BASE_URL=/api/v1`

## Running Locally

1. **Install dependencies** (if not already installed):
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
2. **Start the backend API** (from `server/`):
   ```bash
   npm run dev
   ```
3. **Start the frontend app** (from `client/`):
   ```bash
   npm run dev
   ```
4. Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:5000`.

## Quality Checks & Tests

Run inside `server/` or `client/`:

```bash
npm test
npm run lint
npm run format:check
```
