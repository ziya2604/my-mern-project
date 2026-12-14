const mongoose = require('mongoose');

const CATEGORIES = ['Rent', 'Electricity', 'Groceries', 'Wifi', 'Other'];

const expenseSchema = new mongoose.Schema(
  {
    flat: { type: mongoose.Schema.Types.ObjectId, ref: 'Flat', required: [true, 'Flat is required'], index: true },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [80, 'Title must be 80 characters or fewer'] },
    amount: { type: Number, required: [true, 'Amount is required'], min: [0.01, 'Amount must be greater than 0'] },
    paidBy: { type: mongoose.Schema.Types.ObjectId, required: [true, 'Who paid is required'] },
    splitBetween: {
      type: [mongoose.Schema.Types.ObjectId],
      validate: { validator: (v) => v.length > 0, message: 'Choose at least one person to split with' },
    },
    category: { type: String, enum: { values: CATEGORIES, message: 'Category must be one of: ' + CATEGORIES.join(', ') }, default: 'Other' },
    date: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);
