import { money } from '../api';

export default function ExpenseList({ expenses, members, onDelete }) {
  const nameOf = (id) => members.find((m) => m._id === id)?.name || 'Unknown';
  return (
    <section className="card">
      <h2>Expenses</h2>
      {!expenses.length ? <p className="empty">No expenses yet. Add the first one on the left.</p> : (
        <ul className="ledger">
          {expenses.map((e) => (
            <li key={e._id}>
              <div>
                <strong>{e.title}</strong>
                <span>{e.category} · paid by {nameOf(e.paidBy)} · split {e.splitBetween.length} way{e.splitBetween.length > 1 ? 's' : ''}</span>
              </div>
              <span className="money">{money(e.amount)}</span>
              <button className="ghost danger" onClick={() => onDelete(e)} aria-label={`Delete ${e.title}`}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
