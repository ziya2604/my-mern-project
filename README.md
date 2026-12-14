# Flat Bills Splitter

Flatmates record shared expenses once; the app shows who owes whom and a short list of payments that settles everyone up.

**Problem:** shared flats usually track bills in a WhatsApp group or in someone's memory. One flatmate pays the electricity bill, another buys groceries, and a month later nobody agrees on who owes what.

**Solution:** record each expense once, and the app calculates every person's balance and the payments needed to clear them.

## Features

- Create flats and members; add members later
- Add expenses: title, amount, category, date, who paid, who shares it
- Live balances per person and total spent
- **Settle-up screen:** a short list of payments that clears every balance (greedy, at most people − 1 payments)
- Server and client validation with field-level errors; JSON errors (400/404/500)
- Delete expenses; the selected flat is remembered in the browser

## Technologies used

MongoDB (Atlas) with Mongoose, Express.js, React 18 (Vite), Node.js, Jest and Supertest.

## Architecture

```
server/
  app.js            Express app (importable by tests)
  server.js         connects to MongoDB, starts the server
  models/           Flat (members embedded), Expense
  routes/           flats.js (create, balances, settlements), expenses.js
  utils/settle.js   money maths: splitEvenly, computeBalances, settle
  tests/            unit tests (settle) + API tests (models mocked)
client/src
  api.js            all fetch calls + error normalisation
  App.jsx           state and data loading
  components/       FlatPicker, ExpenseForm, ExpenseList, Balances
docs/               plan.md, api-tests.http, screenshots/
```

### Design decisions

- **Members are embedded in the flat.** They only exist inside a flat and there is no login.
- **Balances are computed, never stored,** so they cannot drift out of sync with the expenses.
- **Integer paise** are used for all money maths to avoid floating-point errors. In uneven splits, leftover paise go to the first sharers so shares always add up to the total.
- **Settle-up algorithm (greedy):** repeatedly make the biggest debtor pay the biggest creditor `min(debt, credit)`. Each payment clears at least one person, so there are at most `people − 1` payments. This is not always the true global minimum (that problem is NP-hard); see limitations.
- **Central error handler** in `app.js` turns Mongoose validation errors into 400 responses and hides internal errors behind a generic 500.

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

## Setup and installation

Requires Node 18+ and a MongoDB Atlas (or local) database.

```bash
npm install
npm run install:all
```

Create `server/.env` from the example (Windows: `copy server\.env.example server\.env`, Mac/Linux: `cp server/.env.example server/.env`) and add your own values:

```
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>/flatbills?appName=Cluster0
```

Never commit `.env`; it is listed in `.gitignore`.

## Running the application

```bash
npm run dev      # API on :5000 and React on http://localhost:5173
npm test         # 17 tests
```

Open http://localhost:5173, create a flat with members, add an expense, and check the Balances and Settle up panels.

## Testing

**Automated:** `npm test` runs 17 Jest and Supertest tests (settlement maths and API behaviour with a mocked model). All pass.

**Manual, against MongoDB Atlas:**

| Check | Result |
|-------|--------|
| Create a flat with members Asha, Ben, Chitra | Works, flat is selected automatically |
| Add ₹900 groceries paid by Asha, split three ways | Asha +₹600, Ben −₹300, Chitra −₹300 |
| Settle up for the same data | Ben pays Asha ₹300, Chitra pays Asha ₹300 |
| Empty title | Red error shown |
| Amount 0 | Error shown, nothing saved |
| Untick everyone in "Split between" | "Choose at least one person" |
| Delete an expense | Balances update |
| Refresh the page | Selected flat is remembered |
| Bad flat id (`/api/flats/123`) | 400 "Invalid flat id" |
| Unknown flat id | 404 "Flat not found" |

**Bugs found and fixed**

1. **Stale member ids in the expense form.** After switching to a different flat, the form still held the previous flat's member ids, so the server rejected the expense ("paidBy and splitBetween must be members of this flat"). Fixed by giving `ExpenseForm` a `key` based on the flat id and member count, so React rebuilds the form with the current flat's ids.
2. **Atlas connection failure on my network.** `querySrv ECONNREFUSED` / `ETIMEOUT` came from my network's DNS. Fixed by setting public DNS servers at the top of `server/server.js`.
3. **Code0 created a stray test file** in `server/utils/` that Jest would have run and failed. I deleted it and kept the tests in `server/tests/`.

## Known limitations

- No login: anyone with access to the app sees all flats.
- Splits are equal only (no custom shares or percentages).
- Greedy settle-up is not guaranteed to be the global minimum number of payments.
- API tests mock the database; there is no automated end-to-end test against live MongoDB.
- Single currency (INR); no editing of expenses (delete and re-add).

## Screenshots

![Home](docs/screenshots/home.png)
![Settle up](docs/screenshots/settle-up.png)

### Code0 screenshots

![Task 1: explaining settle() (part 1)](docs/screenshots/code0-1-explain-settle.png)
![Task 1: explaining settle() (part 2)](docs/screenshots/code0-1-explain-settle1.png)
![Task 2: extra unit test](docs/screenshots/code0-2-test.png)
![Task 3: reviewing expenses.js](docs/screenshots/code0-3-review.png)

## AI development experience (Code0)

I used the Code0 VS Code extension for understanding, testing and reviewing code. I checked each answer myself before using it.

| # | Task | How I used Code0 | What I verified myself | Outcome |
|---|------|------------------|------------------------|---------|
| 1 | Understanding the settle-up function | Asked Code0 to explain `settle()` in `server/utils/settle.js` and why money is stored in paise. It read the file and described the debtor/creditor matching and the floating-point reason for integers. | Traced the ₹900 example by hand (two payments of ₹300 to Asha) and confirmed it against the unit test. Compared Code0's wording to the code: it called the output the "minimal" set of payments, but the code only guarantees at most (people − 1) payments, and it said sorting happens once when it happens inside the loop on every pass. | Explanation was mostly accurate. I corrected the "minimal" claim and kept the limitation in this README. |
| 2 | Writing an extra unit test for `computeBalances` | Asked Code0 for an edge-case Jest test. Its first draft used member names instead of ids and created a duplicate test file in the wrong folder (`server/utils/`). After reading my existing tests it proposed one test for a payer who is not in `splitBetween`. | Spotted that the draft would fail (names vs ids), deleted the stray file, worked the numbers by hand (+10000, −5000, −5000 paise), added the test to `server/tests/settle.test.js` and ran `npm test`: 17 passing. | Kept one of Code0's suggestions after correcting its mistakes. |
| 3 | Reviewing `routes/expenses.js` for missing validation | Asked Code0 to review the file for missing validation or bugs. It listed six issues and suggested rewriting the POST handler. | Tested its claims against my own app. It said empty title, bad amount and empty `splitBetween` return 500, but my error handler in `app.js` maps Mongoose `ValidationError` to 400, and `docs/api-tests.http` test 9 returns 400. I rejected the authorization suggestion (the app has no login by design) and the strict `typeof amount === 'number'` check (it could reject valid form input). | Applied one change: an explicit `isValidObjectId(paidBy)` check so a malformed payer id gets a clear 400. Test 11 is in `docs/api-tests.http`. |