import { useState } from 'react';
import { api, CATEGORIES } from '../api';

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseForm({ flat, onAdded, onMemberAdded }) {
  const ids = flat.members.map((m) => m._id);
  const [v, setV] = useState({ title: '', amount: '', category: 'Groceries', date: today(), paidBy: ids[0] || '' });
  const [sharers, setSharers] = useState(ids);
  const [errors, setErrors] = useState({});
  const [newMember, setNewMember] = useState('');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const toggle = (id) => setSharers(sharers.includes(id) ? sharers.filter((x) => x !== id) : [...sharers, id]);

  async function submit(e) {
    e.preventDefault();
    const local = {};
    if (!v.title.trim()) local.title = 'Enter a title';
    if (!(Number(v.amount) > 0)) local.amount = 'Enter an amount above 0';
    if (!sharers.length) local.splitBetween = 'Choose at least one person';
    setErrors(local);
    if (Object.keys(local).length) return;
    try {
      await api.addExpense({ ...v, amount: Number(v.amount), flat: flat._id, splitBetween: sharers });
      setV({ ...v, title: '', amount: '' });
      await onAdded();
    } catch (ex) { setErrors(Object.keys(ex.fields).length ? ex.fields : { form: ex.message }); }
  }

  async function addMember(e) {
    e.preventDefault();
    if (!newMember.trim()) return;
    try {
      await api.addMember(flat._id, newMember);
      setNewMember('');
      await onMemberAdded();
    } catch (ex) { setErrors({ form: Object.values(ex.fields)[0] || ex.message }); }
  }

  return (
    <section className="card">
      <h2>Add expense</h2>
      <form onSubmit={submit} noValidate>
        {errors.form && <div className="banner" role="alert">{errors.form}</div>}
        <label htmlFor="title">What was it for?</label>
        <input id="title" value={v.title} onChange={set('title')} maxLength={80} />
        {errors.title && <span className="err">{errors.title}</span>}
        <div className="row">
          <div><label htmlFor="amount">Amount (₹)</label><input id="amount" type="number" step="0.01" min="0" value={v.amount} onChange={set('amount')} />
            {errors.amount && <span className="err">{errors.amount}</span>}</div>
          <div><label htmlFor="date">Date</label><input id="date" type="date" value={v.date} onChange={set('date')} /></div>
        </div>
        <div className="row">
          <div><label htmlFor="cat">Category</label>
            <select id="cat" value={v.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label htmlFor="paid">Paid by</label>
            <select id="paid" value={v.paidBy} onChange={set('paidBy')}>{flat.members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}</select></div>
        </div>
        <fieldset>
          <legend>Split between</legend>
          {flat.members.map((m) => (
            <label key={m._id} className="check"><input type="checkbox" checked={sharers.includes(m._id)} onChange={() => toggle(m._id)} /> {m.name}</label>
          ))}
          {errors.splitBetween && <span className="err">{errors.splitBetween}</span>}
        </fieldset>
        <button className="primary">Add expense</button>
      </form>
      <form onSubmit={addMember} className="inline">
        <input aria-label="New member name" placeholder="Add a flatmate" value={newMember} onChange={(e) => setNewMember(e.target.value)} maxLength={40} />
        <button className="ghost">Add</button>
      </form>
    </section>
  );
}
