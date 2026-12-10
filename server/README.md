# Expense Tracker: server (Node.js + MongoDB)

Services for the Expense Tracker. Needs Node.js 20.19 or newer and a MongoDB database (MongoDB Atlas free cluster).

## Set up
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` (your Atlas connection string with the real password) and `JWT_SECRET` (any long random text).
3. `npm run seed` fills the database with the starting data (test login: `demo_user` / `demo123`).
4. `npm run dev` starts the API on http://localhost:5000 (use `npm start` without auto restart).

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Starts the server and restarts it when a file changes |
| `npm run seed` | Empties and refills the three collections with starting data |
| `npm run export` | Writes `database/users.json`, `categories.json` and `expenses.json` (the MongoDB dump) |
| `npm test` | Runs the API tests (they use an in-memory stand-in, no database needed) |

## Services
All services except login need the header `Authorization: Bearer <token>`.

| Service | Method and path | Input | Success | Errors |
|---|---|---|---|---|
| Health check | `GET /api/health` | none | `200 { status: "ok" }` | none |
| Login | `POST /api/auth/login` | `{ username, password }` | `200 { token, user: { id, name } }` | `400` missing input, `401` wrong login |
| Categories | `GET /api/categories` | none | `200 [{ name, subCategories }]` | `401` |
| List expenses | `GET /api/expenses?search=&category=` | optional filters | `200 [expense]` newest first, only the user's own | `401` |
| One expense | `GET /api/expenses/:id` | none | `200 expense` | `401`, `404` |
| Create expense | `POST /api/expenses` | expense | `201 expense` | `400` with a list of problems, `401` |
| Update expense | `PUT /api/expenses/:id` | expense | `200 expense` | `400`, `401`, `404` |
| Delete expense | `DELETE /api/expenses/:id` | none | `204` | `401`, `404` |

An expense looks like `{ title, date: "YYYY-MM-DD", paymentMode, categories, subCategories, items: [{ name, amount, quantity }] }`.

## How it works
- `src/server.js` connects to MongoDB and starts the app. `src/app.js` sets up the routes.
- `src/models` holds the three collection definitions (see `database/DB-STRUCTURE.md`).
- `src/middleware/auth.js` checks the token. Every expense query also filters by the logged-in user's id, so nobody can read or change another user's data.
- `src/validators/expense.js` checks every saved expense (title, date, payment mode, categories, items), so wrong data is rejected even if the front end is bypassed.
- Passwords are stored as bcrypt hashes. Login returns a token that expires after one day.
