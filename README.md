# Expense Tracker

A web app to record personal expenses. React front end, Node.js (Express) services, MongoDB database.

```
client/   React app (Vite)
server/   Node.js services and MongoDB models, seed and export scripts, tests
```

## Run everything
1. Create a free MongoDB Atlas cluster and copy its connection string.
2. Server: `cd server`, then `npm install`, copy `.env.example` to `.env` and fill it in, `npm run seed`, `npm run dev`.
3. Client: in a second terminal `cd client`, then `npm install` and `npm run dev`.
4. Open http://localhost:5173 and log in with `demo_user` / `demo123`.

See `server/README.md` for the list of services and `server/database/DB-STRUCTURE.md` for the database.
