# Flat Bills Splitter

## Why I chose this
Shared flats usually track bills in a WhatsApp group or in someone's memory.
One flatmate pays the electricity bill, another buys groceries, and a month
later nobody agrees on who owes what. Flat Bills Splitter records each expense
once and calculates the balances automatically, so the argument never starts.

## Who uses it
Flatmates sharing rent, electricity, groceries and Wi-Fi.

## Problem
One person pays, others forget, and everyone argues about who owes whom.

## Solution
Record each shared expense once. The app shows each person's balance
and the fewest payments needed to settle everything.

## Workflows
1. Create a flat and add the members
2. Add an expense (who paid, how much, who shares it)
3. See each member's balance
4. Open "Settle up" to see who pays whom

## Data design
- Flat: name, members (each member has a name)
- Expense: flat, title, amount, paidBy, splitBetween, category, date
- Balances are calculated from expenses, never stored, so they cannot go out of sync.