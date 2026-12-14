// One place for all network calls. Non-2xx responses become Errors carrying field messages.
async function request(url, options = {}) {
  let res;
  try {
    res = await fetch(url, { headers: { 'Content-Type': 'application/json' }, ...options });
  } catch {
    throw Object.assign(new Error('Cannot reach the server. Is the API running on port 5000?'), { fields: {} });
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.message || 'Request failed'), { fields: data.errors || {} });
  return data;
}

export const api = {
  listFlats: () => request('/api/flats'),
  createFlat: (body) => request('/api/flats', { method: 'POST', body: JSON.stringify(body) }),
  getFlat: (id) => request(`/api/flats/${id}`),
  addMember: (id, name) => request(`/api/flats/${id}/members`, { method: 'POST', body: JSON.stringify({ name }) }),
  expenses: (id) => request(`/api/expenses?flat=${id}`),
  addExpense: (body) => request('/api/expenses', { method: 'POST', body: JSON.stringify(body) }),
  deleteExpense: (id) => request(`/api/expenses/${id}`, { method: 'DELETE' }),
  balances: (id) => request(`/api/flats/${id}/balances`),
  settlements: (id) => request(`/api/flats/${id}/settlements`),
};

export const CATEGORIES = ['Rent', 'Electricity', 'Groceries', 'Wifi', 'Other'];
export const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
