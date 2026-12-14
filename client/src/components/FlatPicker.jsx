import { useState } from 'react';
import { api } from '../api';

export default function FlatPicker({ flats, flatId, onSelect, onChanged }) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState('');
  const [err, setErr] = useState('');

  async function create(e) {
    e.preventDefault();
    const list = members.split(',').map((m) => m.trim()).filter(Boolean).map((n) => ({ name: n }));
    if (!name.trim()) return setErr('Enter a flat name');
    if (list.length < 2) return setErr('Add at least two members, separated by commas');
    try {
      const flat = await api.createFlat({ name, members: list });
      setName(''); setMembers(''); setErr('');
      await onChanged();
      onSelect(flat._id);
    } catch (ex) { setErr(Object.values(ex.fields)[0] || ex.message); }
  }

  return (
    <section className="card picker">
      <label htmlFor="flat">Flat</label>
      <select id="flat" value={flatId} onChange={(e) => onSelect(e.target.value)}>
        <option value="">Select a flat…</option>
        {flats.map((f) => <option key={f._id} value={f._id}>{f.name}</option>)}
      </select>
      <details>
        <summary>Create a new flat</summary>
        <form onSubmit={create} noValidate>
          <input placeholder="Flat name (e.g. Flat 302)" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
          <input placeholder="Members, comma separated (Asha, Ben, Chitra)" value={members} onChange={(e) => setMembers(e.target.value)} />
          {err && <span className="err">{err}</span>}
          <button className="primary">Create flat</button>
        </form>
      </details>
    </section>
  );
}
