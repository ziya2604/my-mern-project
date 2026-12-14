const express = require('express');
const mongoose = require('mongoose');
const Flat = require('../models/Flat');
const Expense = require('../models/Expense');

const router = express.Router();

// Add an expense: POST /api/expenses
router.post('/', async (req, res, next) => {
  try {
    const { flat: flatId, title, amount, paidBy, splitBetween, category, date } = req.body;

    if (!mongoose.isValidObjectId(flatId)) {
      return res.status(400).json({ message: 'Invalid flat id' });
    }

    const flat = await Flat.findById(flatId);
    if (!flat) {
      return res.status(404).json({ message: 'Flat not found' });
    }

    if (!mongoose.isValidObjectId(paidBy)) {
      return res.status(400).json({ message: 'Invalid payer id' });
    }

    // The payer and everyone sharing must really be members of this flat
    const memberIds = flat.members.map((m) => String(m._id));
    const sharers = [...new Set((splitBetween || []).map(String))]; // remove duplicates
    if ([String(paidBy), ...sharers].some((id) => !memberIds.includes(id))) {
      return res.status(400).json({ message: 'paidBy and splitBetween must be members of this flat' });
    }

    const expense = await Expense.create({
      flat: flatId,
      title,
      amount,
      paidBy,
      splitBetween: sharers,
      category,
      date,
    });
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
});

// List expenses for a flat, newest first: GET /api/expenses?flat=ID
router.get('/', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.query.flat)) {
      return res.status(400).json({ message: 'A valid flat id is required (?flat=ID)' });
    }
    const expenses = await Expense.find({ flat: req.query.flat }).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
});

// Delete an expense: DELETE /api/expenses/:id
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid expense id' });
    }
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;