# Zomato Ops Pro — Backend API

Express 4 API for the Zomato Ops Pro console. See the [root README](../README.md) for the full
project overview, deployment guide and shared environment variables.

## Requirements

- Node.js 20+
- MongoDB Atlas or a local MongoDB instance

## Setup

```bash
cd backend
npm install
cp .env.example .env    # fill MONGO_URI and JWT_SECRET
npm run dev             # http://localhost:5000
```

Check the service:

```bash
curl http://localhost:5000/api/health
# { "status": "ok", "db": "connected", ... }
```

## Scripts

| Command             | Description                                         |
|---------------------|-----------------------------------------------------|
| `npm run dev`       | Start with `node --watch`.                          |
| `npm start`         | Start in production mode.                           |
| `npm run seed`      | Create/update demo accounts.                        |
| `npm run normalize` | Repair legacy order documents (times, rider names, active flags). |
| `npm run link-google -- <username> <email>` | Link a Google email to an existing account so it can use Google sign-in. |

## Layout

```
server.js                 bootstrap, DB connect, optional auto-seed, graceful shutdown
src/
  app.js                  express app, security middleware, /api/health, route mounts
  config/env.js           env loading + validation (rejects weak secrets in production)
  config/db.js            mongoose connection pool
  middleware/auth.js      Bearer JWT verification, user load, requireRole()
  middleware/error.js     404 + centralized error translation
  models/User.js          roles, partnerId partial-unique index, password hashing
  models/Order.js         status flow, rider partial-unique active index
  controllers/            auth, order, partners logic
  routes/                 auth.routes.js, order.routes.js, partner.routes.js, partners.routes.js
  scripts/                seed.js, normalizeOrders.js
```

## API

Base path `/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Route                       | Access            |
|--------|-----------------------------|-------------------|
| POST   | `/auth/login`               | public            |
| POST   | `/auth/register`            | public (rider only, 10/hour per IP) |
| POST   | `/auth/google`              | public            |
| GET    | `/auth/me`                  | authenticated     |
| GET    | `/orders`                   | manager           |
| POST   | `/orders`                   | manager           |
| PUT    | `/orders/:orderId/assign`   | manager           |
| PUT    | `/orders/:orderId/status`   | manager, partner  |
| GET    | `/partner/orders`           | partner           |
| GET    | `/partners`                 | manager           |
| GET    | `/health`                   | public            |

## Business rules

- Status advances strictly `PREP → PICKED → ON_ROUTE → DELIVERED`.
- An order needs an assigned rider before its status can change.
- A rider can hold only one active order; assignment is atomic and returns `409` when the rider is busy.
- Riders may only update their own orders.
- Delivering an order frees the rider for the next assignment.
- Public sign-up creates rider accounts only and allocates the next free partner ID atomically;
  manager accounts cannot be created through the API.

## Security

- Passwords hashed with bcrypt; JWT signed with `JWT_SECRET` and expiring after `JWT_EXPIRES_IN`.
- Helmet headers, CORS allow-list, compression, 16 kB JSON limit, global + login + registration
  rate limits.
- Google sign-in verifies the access token against Google's tokeninfo endpoint, checks the audience
  and requires a linked, active account — it never creates users.
- `.env` is git-ignored — commit only `.env.example`.

## Demo accounts (auto-seeded in development)

| Username  | Password    | Role     |
|-----------|-------------|----------|
| `manager` | `manager123`| manager  |
| `rider1`  | `rider123`  | partner  |
| `rider2`  | `rider123`  | partner  |
| `rider3`  | `rider123`  | partner  |
