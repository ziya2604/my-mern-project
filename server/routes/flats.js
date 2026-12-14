const express = require('express');
const mongoose = require('mongoose');
const Flat = require('../models/Flat');
const Expense = require('../models/Expense');
const { computeBalances, settle } = require('../utils/settle');

const router = express.Router();

function checkId(req, res, next) {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid flat id' });
  next();
}

// List flats: GET /api/flats
router.get('/', async (_req, res, next) => {
  try {
    res.json(await Flat.find().sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

// Create a flat: POST /api/flats
router.post('/', async (req, res, next) => {
  try {
    const flat = await Flat.create({ name: req.body.name, members: req.body.members || [] });
    res.status(201).json(flat);
  } catch (err) { next(err); }
});

// Get one flat: GET /api/flats/:id
router.get('/:id', checkId, async (req, res, next) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    res.json(flat);
  } catch (err) { next(err); }
});

// Add a member: POST /api/flats/:id/members
router.post('/:id/members', checkId, async (req, res, next) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    flat.members.push({ name: req.body.name });
    await flat.save();
    res.status(201).json(flat);
  } catch (err) { next(err); }
});

// Balances: GET /api/flats/:id/balances
router.get('/:id/balances', checkId, async (req, res, next) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    const expenses = await Expense.find({ flat: flat._id });
    const balances = computeBalances(flat.members, expenses);
    const totalSpent = expenses.reduce((s, e) => s + Math.round(e.amount * 100), 0) / 100;
    res.json({ totalSpent, balances: balances.map(({ balancePaise, ...b }) => b) });
  } catch (err) { next(err); }
});

// Settle up: GET /api/flats/:id/settlements
router.get('/:id/settlements', checkId, async (req, res, next) => {
  try {
    const flat = await Flat.findById(req.params.id);
    if (!flat) return res.status(404).json({ message: 'Flat not found' });
    const expenses = await Expense.find({ flat: flat._id });
    res.json({ payments: settle(computeBalances(flat.members, expenses)) });
  } catch (err) { next(err); }
});

module.exports = router;
