const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Member name is required'],
    trim: true,
    maxlength: [40, 'Member name must be 40 characters or fewer'],
  },
});

const flatSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Flat name is required'],
      trim: true,
      maxlength: [60, 'Flat name must be 60 characters or fewer'],
    },
    members: [memberSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Flat', flatSchema);