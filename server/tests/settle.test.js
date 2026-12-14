const { splitEvenly, computeBalances, settle } = require('../utils/settle');

const members = [{ _id: 'a', name: 'Asha' }, { _id: 'b', name: 'Ben' }, { _id: 'c', name: 'Chitra' }];

describe('splitEvenly', () => {
  it('always adds up to the total, even with leftover paise', () => {
    const shares = splitEvenly(1000, ['a', 'b', 'c']); // Rs 10 / 3
    expect(shares.map((s) => s[1])).toEqual([334, 333, 333]);
    expect(shares.reduce((s, x) => s + x[1], 0)).toBe(1000);
  });
});

describe('computeBalances', () => {
  it('matches the worked example: Asha pays 900 for three people', () => {
    const b = computeBalances(members, [{ amount: 900, paidBy: 'a', splitBetween: ['a', 'b', 'c'] }]);
    expect(b.map((x) => x.balance)).toEqual([600, -300, -300]);
  });
  it('balances always sum to zero', () => {
    const exp = [
      { amount: 100.1, paidBy: 'a', splitBetween: ['a', 'b', 'c'] },
      { amount: 57.77, paidBy: 'b', splitBetween: ['a', 'c'] },
    ];
    expect(computeBalances(members, exp).reduce((s, x) => s + x.balancePaise, 0)).toBe(0);
  });
  it('a person who pays only for themselves owes nothing', () => {
    const b = computeBalances(members, [{ amount: 50, paidBy: 'b', splitBetween: ['b'] }]);
    expect(b.every((x) => x.balance === 0)).toBe(true);
  });
    it('credits a payer who is not included in splitBetween', () => {
    const b = computeBalances(members, [
      { amount: 100, paidBy: 'a', splitBetween: ['b', 'c'] },
    ]);
    // Asha paid ₹100 entirely for Ben and Chitra, so she is owed the full amount.
    expect(b.map((x) => x.balancePaise)).toEqual([10000, -5000, -5000]);
    expect(b.reduce((sum, x) => sum + x.balancePaise, 0)).toBe(0);
  });
});

describe('settle', () => {
  it('produces the two payments from the worked example', () => {
    const p = settle(computeBalances(members, [{ amount: 900, paidBy: 'a', splitBetween: ['a', 'b', 'c'] }]));
    expect(p).toHaveLength(2);
    expect(p.every((x) => x.to === 'Asha' && x.amount === 300)).toBe(true);
  });
  it('returns no payments when everyone is even', () => {
    expect(settle(computeBalances(members, []))).toEqual([]);
  });
  it('clears every balance using at most (people - 1) payments', () => {
    const exp = [
      { amount: 1200, paidBy: 'a', splitBetween: ['a', 'b', 'c'] },
      { amount: 450.5, paidBy: 'b', splitBetween: ['a', 'b'] },
      { amount: 99.99, paidBy: 'c', splitBetween: ['a', 'b', 'c'] },
    ];
    const balances = computeBalances(members, exp);
    const payments = settle(balances);
    expect(payments.length).toBeLessThanOrEqual(members.length - 1);
    const net = Object.fromEntries(balances.map((b) => [b.memberId, b.balancePaise]));
    payments.forEach((p) => { net[p.fromId] += Math.round(p.amount * 100); net[p.toId] -= Math.round(p.amount * 100); });
    expect(Object.values(net).every((v) => v === 0)).toBe(true);
  });
});
