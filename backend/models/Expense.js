const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [80, 'Title cannot be more than 80 characters'],
    },

    amount: {
      type: Number,
      required: [true, 'Amount is required'],
      min: [0.01, 'Amount must be at least 0.01'],
    },

    paidBy: {
      type: String,
      required: [true, 'Payer is required'],
      trim: true,
    },

    participantsCount: {
      type: Number,
      min: [1, 'Participants count must be at least 1'],
      default: 2,
    },

    category: {
      type: String,
      enum: ['Food', 'Rent', 'Travel', 'Utilities', 'Other'],
      default: 'Other',
    },

    groupId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group',
      default: null,
    },

    splits: [
      {
        memberName: {
          type: String,
          required: true,
        },
        share: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);