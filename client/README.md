# Expense Tracker: client (React)

The front end of the Expense Tracker. It talks to the Node.js server in the `server` folder.

## Run it
1. Start the server first (see `../server/README.md`).
2. `npm install`
3. Copy `.env.example` to `.env` if your server is not on `http://localhost:5000`.
4. `npm run dev`, then open the address shown (usually http://localhost:5173).

Test login after seeding the database: `demo_user` / `demo123`.

## Screens
- **Login:** username and password, checked by the server
- **Expenses:** the user's name, summary cards and the list of expenses, with "Add New Expense"
- **Expense Details:** an existing expense or an empty form. Searchable multi-select Category and Sub Category (the options come from the server), items list, Save and Cancel
- **Add Item popup:** add an item, or edit one with the pen icon. The cross mark deletes it

## How it works
- `src/api.js` holds every call to the server and keeps the login token.
- `src/LoadingContext.jsx` shows a loading indicator while a service runs. After a service succeeds and the app moves to the next page, the indicator is hidden only once that page is on the screen.
- If the login expires, the app returns to the Login page. If the server cannot be reached, a message with a "Try again" button is shown.
