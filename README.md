# Zomato Ops Pro — Kitchen & Delivery Console

A production-grade MERN operations console for restaurant kitchens and delivery riders.
Managers log orders and dispatch riders; riders advance deliveries from prep to doorstep on
their phones. Built with React 19 + Vite, Express 4, MongoDB/Mongoose, and JWT auth with
role-based access.

---

## Highlights

- **JWT authentication** with bcrypt password hashing and role-based routes (`manager`, `partner`),
  including self-service rider sign-up and optional Google sign-in.
- **Atomic rider assignment** — a rider can only hold one active order (enforced with a partial
  unique index plus a conditional `findOneAndUpdate`, so two managers cannot double-book a rider).
- **Sequential delivery flow** — `PREP → PICKED → ON_ROUTE → DELIVERED`, with server-side
  transition and ownership checks; riders can only advance their own orders.
- **Live dashboards** — manager table with search, status filters, stats and rider availability;
  rider card view with one-tap status updates. Both poll every 5 s and refetch on focus.
- **Responsive design system** — CSS custom properties, mobile-first breakpoints, and a
  table-to-card transformation below 900 px.
- **Hardened API** — helmet, CORS allow-list, compression, rate limiting (global + stricter login
  limiter), 16 kB JSON body cap, centralized error handler, graceful shutdown.
- **Data normalization script** to repair legacy orders (clamp invalid prep/ETA times, backfill
  rider names, reset orphaned orders, dedupe active assignments).

## Repository layout

```
Zomato_Project/
├─ backend/
│  ├─ server.js                 # bootstrap: env → db → seed → listen → graceful shutdown
│  └─ src/
│     ├─ app.js                 # express app, security middleware, /api/health
│     ├─ config/               # env validation, mongoose connection
│     ├─ controllers/          # auth, order, partner logic
│     ├─ middleware/           # JWT auth + roles, error handling
│     ├─ models/               # User, Order (indexes + validation)
│     ├─ routes/               # /api/auth, /api/orders, /api/partner, /api/partners
│     └─ scripts/              # seed demo accounts, normalize legacy orders
└─ frontend/
   └─ src/
      ├─ api/                  # axios client + token handling
      ├─ components/           # header, table, cards, forms, guards, skeletons…
      ├─ context/              # AuthProvider, ToastProvider
      ├─ hooks/                # useOrders, usePartners, useAuth, useToast
      ├─ pages/                # Login, Signup, ManagerDashboard, PartnerDashboard, NotFound
      ├─ styles/               # base tokens, app styles, responsive rules
      └─ utils/                # status metadata, formatting helpers
```

## Quick start

**Prerequisites:** Node.js 20+, a MongoDB instance (Atlas or local).

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env          # then fill MONGO_URI and JWT_SECRET
npm run dev                   # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173 (proxies /api to :5000)
```

On first boot with `AUTO_SEED=true`, demo accounts are created if the users collection is empty.

| Account  | Username  | Password    |
|----------|-----------|-------------|
| Manager  | `manager` | `manager123`|
| Rider 1  | `rider1`  | `rider123`  |
| Rider 2  | `rider2`  | `rider123`  |
| Rider 3  | `rider3`  | `rider123`  |

> Change or remove demo credentials before any public deployment (`AUTO_SEED=false` in production).

Riders can also self-register at `/signup`; a free partner ID is allocated automatically and the
new rider appears in the manager's availability list. Manager accounts stay ops-controlled and
cannot be created from the public form. Registration is capped at 10 accounts per hour per IP.

### Google sign-in (optional)

1. Create an OAuth 2.0 **Web application** client in Google Cloud Console and add your origins
   (`http://localhost:5173` and your deployed frontend) under *Authorized JavaScript origins*.
2. Set `GOOGLE_CLIENT_ID` (backend) and `VITE_GOOGLE_CLIENT_ID` (frontend) to the same client ID.
3. Link the Google email to an existing console account:

   ```bash
   cd backend
   npm run link-google -- manager you@gmail.com
   ```

Google is only a second way to sign in — it never creates new manager or rider accounts.

## Environment variables

### Backend (`backend/.env`)

| Variable        | Required | Description                                                        |
|-----------------|----------|--------------------------------------------------------------------|
| `MONGO_URI`     | yes      | MongoDB connection string.                                         |
| `JWT_SECRET`    | yes      | ≥ 32-char random string. Server refuses to boot with a weak secret in production. |
| `JWT_EXPIRES_IN`| no       | Token lifetime, default `12h`.                                     |
| `PORT`          | no       | Default `5000`.                                                    |
| `NODE_ENV`      | no       | `development` / `production`.                                      |
| `CORS_ORIGINS`  | no       | Comma-separated allowed origins. Required in production.           |
| `AUTO_SEED`     | no       | `true` seeds demo accounts when the users collection is empty.     |
| `GOOGLE_CLIENT_ID` | no    | OAuth 2.0 Web client ID. Enables Google sign-in; must match the frontend value. |

Generate a secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend (`frontend/.env`)

| Variable       | Description                                                                 |
|----------------|-----------------------------------------------------------------------------|
| `VITE_API_URL` | Full API base URL **including `/api`** (e.g. `https://api.example.com/api`). Leave empty locally to use the Vite proxy. |
| `VITE_GOOGLE_CLIENT_ID` | Same OAuth 2.0 Web client ID as the backend. Enables the "Continue with Google" button. |

## API

All routes are under `/api`. Protected routes expect `Authorization: Bearer <token>`.

| Method | Route                              | Access           | Purpose                                  |
|--------|------------------------------------|------------------|------------------------------------------|
| POST   | `/auth/login`                      | public           | Exchange credentials for a JWT.          |
| POST   | `/auth/register`                   | public           | Create a rider account (rate-limited; managers are provisioned by ops). |
| POST   | `/auth/google`                     | public           | Exchange a Google access token for a JWT (linked accounts only). |
| GET    | `/auth/me`                         | any authenticated| Current user profile.                    |
| GET    | `/orders`                          | manager          | List orders; supports `status` + `search`.|
| POST   | `/orders`                          | manager          | Create an order (auto-generated ID).     |
| PUT    | `/orders/:orderId/assign`          | manager          | Assign an available rider.               |
| PUT    | `/orders/:orderId/status`          | manager, partner | Advance status (rider: own orders only). |
| GET    | `/partner/orders`                  | partner          | Active + recent orders for the rider.    |
| GET    | `/partners`                        | manager          | Riders with live availability.           |
| GET    | `/health`                          | public           | Service + database health.               |

Orders move strictly forward:

```
PREP ──▶ PICKED ──▶ ON_ROUTE ──▶ DELIVERED
```

An order cannot advance until a rider is assigned, and a `DELIVERED` order frees the rider.

## Scripts

| Location  | Command             | Purpose                                      |
|-----------|---------------------|----------------------------------------------|
| backend   | `npm run dev`       | Start API with `node --watch`.               |
| backend   | `npm start`         | Start API (production).                      |
| backend   | `npm run seed`      | Upsert demo accounts.                        |
| backend   | `npm run normalize` | Repair/normalize legacy order documents.     |
| frontend  | `npm run dev`       | Start Vite dev server.                       |
| frontend  | `npm run build`     | Production build into `dist/`.               |
| frontend  | `npm run lint`      | ESLint.                                      |

## Deployment

**Backend (Render / Railway / Fly.io):**
Set `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGINS=https://<your-frontend-domain>`
and `AUTO_SEED=false`. Start command: `npm start` from `backend/`.

**Frontend (Vercel / Netlify):**
Root directory `frontend/`, build `npm run build`, output `dist/`. Set `VITE_API_URL` to the deployed
API including `/api`. `frontend/vercel.json` provides SPA rewrites so deep links such as
`/manager` and `/partner` survive a refresh.

**Database (MongoDB Atlas):**
Allow-list the backend host (or `0.0.0.0/0` only for initial setup) and create a dedicated
least-privilege database user.

## Security notes

- `.env` files are git-ignored. Commit only `.env.example`.
- If credentials were ever committed, rotate the Atlas password and `JWT_SECRET` — removing the
  file does not remove it from git history.
- Demo passwords are for local development only.

## License

Educational / portfolio project.
