// All money maths is done in integer paise to avoid floating-point errors (0.1 + 0.2 !== 0.3).
const toPaise = (rupees) => Math.round(rupees * 100);

// Split a total across people. Any leftover paise go to the first few people,
// so the shares always add up to exactly the total.
function splitEvenly(totalPaise, ids) {
  const base = Math.floor(totalPaise / ids.length);
  let remainder = totalPaise - base * ids.length;
  return ids.map((id) => {
    const extra = remainder > 0 ? 1 : 0;
    remainder -= extra;
    return [id, base + extra];
  });
}

// balance > 0 : the flat owes this person.  balance < 0 : this person owes the flat.
function computeBalances(members, expenses) {
  const paise = new Map(members.map((m) => [String(m._id), 0]));
  for (const e of expenses) {
    const total = toPaise(e.amount);
    const payer = String(e.paidBy);
    paise.set(payer, (paise.get(payer) || 0) + total);
    for (const [id, share] of splitEvenly(total, e.splitBetween.map(String))) {
      paise.set(id, (paise.get(id) || 0) - share);
    }
  }
  return members.map((m) => {
    const p = paise.get(String(m._id)) || 0;
    return { memberId: String(m._id), name: m.name, balancePaise: p, balance: p / 100 };
  });
}

// Greedy settle-up: repeatedly let the biggest debtor pay the biggest creditor.
// Each payment clears at least one person, so there are at most (people - 1) payments.
function settle(balances) {
  const debtors = balances.filter((b) => b.balancePaise < 0).map((b) => ({ ...b, left: -b.balancePaise }));
  const creditors = balances.filter((b) => b.balancePaise > 0).map((b) => ({ ...b, left: b.balancePaise }));
  const payments = [];
  while (debtors.length && creditors.length) {
    debtors.sort((a, b) => b.left - a.left);
    creditors.sort((a, b) => b.left - a.left);
    const d = debtors[0];
    const c = creditors[0];
    const pay = Math.min(d.left, c.left);
    payments.push({ from: d.name, fromId: d.memberId, to: c.name, toId: c.memberId, amount: pay / 100 });
    d.left -= pay;
    c.left -= pay;
    if (d.left === 0) debtors.shift();
    if (c.left === 0) creditors.shift();
  }
  return payments;
}

module.exports = { toPaise, splitEvenly, computeBalances, settle };