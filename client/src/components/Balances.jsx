import { money } from '../api';

export default function Balances({ balances, payments }) {
  if (!balances) return null;
  return (
    <section className="card">
      <h2>Balances <small>total spent {money(balances.totalSpent)}</small></h2>
      <ul className="balances">
        {balances.balances.map((b) => (
          <li key={b.memberId}>
            <span>{b.name}</span>
            <span className={b.balance > 0 ? 'pos' : b.balance < 0 ? 'neg' : ''}>
              {b.balance > 0 ? `is owed ${money(b.balance)}` : b.balance < 0 ? `owes ${money(-b.balance)}` : 'all settled'}
            </span>
          </li>
        ))}
      </ul>
      <h3>Settle up</h3>
      {!payments.length ? <p className="empty">Nobody owes anything.</p> : (
        <ol className="settle">
          {payments.map((p, i) => <li key={i}><b>{p.from}</b> pays <b>{p.to}</b> <span className="money">{money(p.amount)}</span></li>)}
        </ol>
      )}
      <p className="hint">{payments.length} payment{payments.length === 1 ? '' : 's'} clear every balance.</p>
    </section>
  );
}
