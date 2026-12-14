# Flat Bills Splitter

Flatmates record shared expenses once; the app shows who owes whom and the **fewest payments needed to settle up**.

**Problem:** shared flats track bills in WhatsApp or memory, so nobody agrees on who owes what.

## Features
- Create flats and members; add members later
- Add expenses: title, amount, category, date, who paid, who shares it
- Live balances per person and total spent
- **Settle-up screen**: minimal-style list of payments that clears every balance
- Server and client validation with field-level errors; JSON errors (400/404/500)
- Delete expenses; selected flat remembered in the browser

## Tech stack
MongoDB (Atlas) + Mongoose, Express.js, React 18 (Vite), Node.js, Jest + Supertest.

## Architecture
```
server/
  app.js            Express app (importable by tests)
  server.js         connects to MongoDB, starts the server
  models/           Flat (members embedded), Expense
  routes/           flats.js (CRUD, balances, settlements), expenses.js
  utils/settle.js   money maths: splitEvenly, computeBalances, settle
  tests/            unit tests (settle) + API tests (models mocked)
client/src
  api.js            all fetch calls + error normalisation
  App.jsx           state and data loading
  components/       FlatPicker, ExpenseForm, ExpenseList, Balances
docs/               plan.md, api-tests.http
```

### Design decisions
- **Members are embedded in the flat**: they only exist inside a flat and there is no login.
- **Balances are computed, never stored**, so they cannot drift out of sync with expenses.
- **Integer paise** are used for all maths to avoid floating-point errors; uneven splits give leftover paise to the first sharers so shares always sum to the total.
- **Settle-up algorithm (greedy):** repeatedly make the biggest debtor pay the biggest creditor `min(debt, credit)`. Each payment clears at least one person, so at most `people - 1` payments. This is not always the true global minimum (that problem is NP-hard); see limitations.

### API
| Method | Route | Purpose |
|---|---|---|
| GET/POST | `/api/flats` | List / create flat |
| GET | `/api/flats/:id` | One flat |
| POST | `/api/flats/:id/members` | Add member |
| GET | `/api/flats/:id/balances` | Balance per member + total |
| GET | `/api/flats/:id/settlements` | Who pays whom |
| GET/POST | `/api/expenses` (`?flat=ID`) | List / add expense |
| DELETE | `/api/expenses/:id` | Delete expense |

## Setup
Requires Node 18+ and a MongoDB Atlas (or local) database.
```bash
npm run install:all
cp server/.env.example server/.env     # then put your MONGO_URI in it
```
`server/.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/flatbills?appName=Cluster0
```

## Run
```bash
npm run dev      # API :5000 + React http://localhost:5173
npm test         # 16 tests
```

## Testing
- `server/tests/settle.test.js`: split remainders, balances sum to zero, worked example (Asha pays 900 for three -> two payments of 300), settle-up clears all balances in at most n-1 payments.
- `server/tests/api.test.js`: bad ids (400), missing records (404), Mongoose validation mapping, payer not in flat (400), balances and settlements endpoints.
- `docs/api-tests.http`: manual requests (REST Client extension) run against the live database.
- *Manual run-through against MongoDB Atlas: (write what you actually tested and any bugs you fixed).*

## Known limitations
- No login: anyone with access to the app sees all flats.
- Splits are equal only (no custom shares or percentages).
- Greedy settle-up is not guaranteed to be the global minimum number of payments.
- API tests mock the database; there is no automated end-to-end test against live MongoDB.
- Single currency (INR); no editing of expenses (delete and re-add).

## Screenshots
_Add screenshots to `docs/` and link them here._

## AI development experience (Code0)
_Write this yourself from real usage._

| # | Task | How Code0 helped | What I verified independently | Outcome |
|---|------|------------------|-------------------------------|---------|
| 1 | | | | |
| 2 | | | | |
| 3 | | | | |
