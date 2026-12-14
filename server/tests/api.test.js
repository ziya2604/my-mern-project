// API tests use the real Express app with the Mongoose models mocked (no database needed).
jest.mock('../models/Flat');
jest.mock('../models/Expense');
const request = require('supertest');
const Flat = require('../models/Flat');
const Expense = require('../models/Expense');
const app = require('../app');

const FLAT = '64b7f0f2a1b2c3d4e5f60718';
const flat = { _id: FLAT, name: 'Flat 302', members: [{ _id: 'a1', name: 'Asha' }, { _id: 'b1', name: 'Ben' }] };

beforeEach(() => jest.resetAllMocks());

describe('flats', () => {
  it('400 on malformed flat id', async () => {
    expect((await request(app).get('/api/flats/123')).status).toBe(400);
  });
  it('404 when flat is missing', async () => {
    Flat.findById.mockResolvedValue(null);
    expect((await request(app).get(`/api/flats/${FLAT}`)).status).toBe(404);
  });
  it('maps Mongoose validation errors to 400 with field messages', async () => {
    Flat.create.mockRejectedValue({ name: 'ValidationError', errors: { name: { message: 'Flat name is required' } } });
    const res = await request(app).post('/api/flats').send({ name: '' });
    expect(res.status).toBe(400);
    expect(res.body.errors.name).toBe('Flat name is required');
  });
  it('settlements: Asha paid 100 shared by both -> Ben pays Asha 50', async () => {
    Flat.findById.mockResolvedValue(flat);
    Expense.find.mockResolvedValue([{ amount: 100, paidBy: 'a1', splitBetween: ['a1', 'b1'] }]);
    const res = await request(app).get(`/api/flats/${FLAT}/settlements`);
    expect(res.status).toBe(200);
    expect(res.body.payments).toEqual([{ from: 'Ben', fromId: 'b1', to: 'Asha', toId: 'a1', amount: 50 }]);
  });
  it('balances endpoint returns totals', async () => {
    Flat.findById.mockResolvedValue(flat);
    Expense.find.mockResolvedValue([{ amount: 100, paidBy: 'a1', splitBetween: ['a1', 'b1'] }]);
    const res = await request(app).get(`/api/flats/${FLAT}/balances`);
    expect(res.body.totalSpent).toBe(100);
    expect(res.body.balances.map((b) => b.balance)).toEqual([50, -50]);
  });
});

describe('expenses', () => {
  const body = { flat: FLAT, title: 'Groceries', amount: 100, paidBy: '64b7f0f2a1b2c3d4e5f60001', splitBetween: [] };
  it('rejects a payer who is not in the flat', async () => {
    Flat.findById.mockResolvedValue({ ...flat, members: [{ _id: { toString: () => 'x' } }] });
    const res = await request(app).post('/api/expenses').send(body);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/members of this flat/);
  });
  it('lists only with a valid flat id', async () => {
    expect((await request(app).get('/api/expenses')).status).toBe(400);
  });
  it('404 when deleting a missing expense', async () => {
    Expense.findByIdAndDelete.mockResolvedValue(null);
    expect((await request(app).delete(`/api/expenses/${FLAT}`)).status).toBe(404);
  });
  it('unknown route returns JSON 404', async () => {
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Route not found');
  });
});
