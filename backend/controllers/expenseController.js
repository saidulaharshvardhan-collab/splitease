const Expense = require('../models/Expense');

const getExpenses = async (req, res, next) => {
  try {
    const { category } = req.query;

    let filter = {};
    if (category && category !== 'All') {
      filter.category = category;
    }

    const expenses = await Expense.find(filter).sort({ createdAt: -1 });
    const count = expenses.length;
    const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    res.json({ expenses, count, totalAmount });
  } catch (error) {
    next(error);
  }
};

const createExpense = async (req, res, next) => {
  try {
    const { title, amount, paidBy, participantsCount, category } = req.body;

    const expense = new Expense({
      title,
      amount,
      paidBy,
      participantsCount,
      category,
    });

    const savedExpense = await expense.save();
    res.status(201).json(savedExpense);
  } catch (error) {
    next(error);
  }
};

const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!require('mongoose').Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid expense ID' });
    }

    const deletedExpense = await Expense.findByIdAndDelete(id);

    if (!deletedExpense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    res.status(200).json({ message: 'Expense deleted', id: deletedExpense._id });
  } catch (error) {
    next(error);
  }
};

module.exports = { getExpenses, createExpense, deleteExpense };
