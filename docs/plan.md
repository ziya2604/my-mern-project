# Flat Bills Splitter

## Why I chose this
Shared flats usually track bills in a WhatsApp group or in someone's memory. One flatmate pays the electricity bill, another buys groceries, and a month later nobody agrees on who owes what. This app records each expense once and calculates balances automatically.

## Workflows
1. Create a flat and add members
2. Add an expense (who paid, how much, who shares it)
3. See each member's balance
4. Open "Settle up" to see who pays whom

## Data design
- Flat: name, members (embedded, each with its own _id)
- Expense: flat, title, amount, paidBy, splitBetween, category, date
- Balances are calculated from expenses, never stored, so they cannot go out of sync.
