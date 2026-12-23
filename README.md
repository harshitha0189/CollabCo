# CollabCo

CollabCo is a full-stack creator and brand collaboration platform built with React, React-Bootstrap, Express, JWT, and SQLite. Creators can publish a profile, discover campaign briefs, apply, and follow application status. Brands can publish campaigns, review pitches, and manage applications. Admin accounts can view platform totals, moderate campaigns, and manage users.

## Requirements

- Node.js 22.5+
- npm

## Run locally

1. Configure and start the API. SQLite creates its database file automatically; no separate database server or Atlas account is needed.

   ```bash
   cd backend
   cp .env.example .env
   # Replace JWT_SECRET with a long random value.
   npm install
   npm run seed
   npm run dev
   ```

2. In another terminal, start the web client:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. Open <http://localhost:5173>. The API health check is at <http://localhost:5001/api/health>.

If the API is hosted at a different URL, define `VITE_API_URL` in `frontend/.env` (for example, `VITE_API_URL=http://localhost:5001/api`).

## Demo accounts

Run `npm run seed` from `backend` to create or update the sample profiles, brands, and campaigns. The demo password for each account is `CollabDemo2026!`.

| Role | Email |
| --- | --- |
| Creator | creator@collabconnect.demo |
| Brand | brand@collabconnect.demo |
| Admin | admin@collabconnect.demo |

Change demo passwords and secrets before exposing the app outside local development. Seeded content uses fictional profiles and example links.

## Main API

All endpoints are prefixed by `/api`. Protected routes require `Authorization: Bearer <token>`.

| Area | Routes |
| --- | --- |
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Creators | `GET /creators`, `GET/PUT /creators/me`, `GET /creators/:userId` |
| Brands | `GET/PUT /brands/me`, `GET /brands/:userId` |
| Campaigns | `GET /campaigns`, `GET/POST /campaigns`, `GET/PUT/DELETE /campaigns/:id`, `GET /campaigns/mine` |
| Applications | `POST /campaigns/:campaignId/applications`, `GET /applications/mine`, `GET /applications/brand`, `GET /campaigns/:campaignId/applications`, `PATCH /applications/:id` |
| Reviews | `GET /reviews/me`, `GET /reviews/user/:userId`, `POST /reviews` |
| Admin | `GET /admin/stats`, `GET /admin/users`, `GET /admin/campaigns`, `DELETE /admin/users/:id`, `DELETE /admin/campaigns/:id` |

## Project structure

```text
backend/
  config/       SQLite database connection and schema
  controllers/  Request handlers
  middleware/   Authentication and error handling
  models/       SQLite data models
  routes/       REST API routes
  server.js
  seed.js
frontend/
  src/components/
  src/context/
  src/pages/
  src/services/
  src/App.jsx
  src/index.css
  src/main.jsx
```

## Build and configuration

Create `backend/.env` from `.env.example`. `DATABASE_FILE` selects the SQLite database file (default: `backend/data/collabco.sqlite`); `CLIENT_URL` controls the allowed browser origin. The frontend defaults to `http://localhost:5001/api` for the API base URL. Build the React client with `cd frontend && npm run build`.

The initial admin account is provided by the local seed script for demo use. Do not expose demo credentials in a public deployment; replace them with managed account provisioning and rotate all local secrets.
