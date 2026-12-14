import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import FlatPicker from './components/FlatPicker.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Balances from './components/Balances.jsx';

const KEY = 'flat-bills:selected';
const readSaved = () => { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } };

export default function App() {
  const [flats, setFlats] = useState([]);
  const [flatId, setFlatId] = useState(readSaved());
  const [data, setData] = useState({ flat: null, expenses: [], balances: null, payments: [] });
  const [error, setError] = useState('');

  const loadFlats = useCallback(async () => {
    try { setFlats(await api.listFlats()); } catch (e) { setError(e.message); }
  }, []);

  const loadFlat = useCallback(async (id) => {
    if (!id) return;
    try {
      const [flat, expenses, balances, s] = await Promise.all([api.getFlat(id), api.expenses(id), api.balances(id), api.settlements(id)]);
      setData({ flat, expenses, balances, payments: s.payments });
      setError('');
    } catch (e) {
      setError(e.message);
      setData({ flat: null, expenses: [], balances: null, payments: [] });
    }
  }, []);

  useEffect(() => { loadFlats(); }, [loadFlats]);
  useEffect(() => {
    try { localStorage.setItem(KEY, flatId); } catch { /* storage unavailable: ignore */ }
    loadFlat(flatId);
  }, [flatId, loadFlat]);

  const refresh = () => loadFlat(flatId);

  async function removeExpense(e) {
    if (!window.confirm(`Delete "${e.title}"?`)) return;
    try { await api.deleteExpense(e._id); await refresh(); } catch (err) { setError(err.message); }
  }

  return (
    <div className="shell">
      <header>
        <h1>Flat Bills Splitter</h1>
        <p>Add shared expenses once. See who owes whom and the fewest payments to settle up.</p>
      </header>
      {error && <div className="banner" role="alert">{error}</div>}
      <FlatPicker flats={flats} flatId={flatId} onSelect={setFlatId} onChanged={loadFlats} />
      {data.flat ? (
        <main className="grid">
          <div>
            <ExpenseForm
  key={`${data.flat._id}-${data.flat.members.length}`}
  flat={data.flat}
  onAdded={refresh}
  onMemberAdded={refresh}
/>
          </div>
          <div>
            <Balances balances={data.balances} payments={data.payments} />
            <ExpenseList expenses={data.expenses} members={data.flat.members} onDelete={removeExpense} />
          </div>
        </main>
      ) : (
        <p className="empty">Create a flat or pick one above to get started.</p>
      )}
    </div>
  );
}
