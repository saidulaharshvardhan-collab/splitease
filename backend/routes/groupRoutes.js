const express = require('express');

const {
  getGroups,
  createGroup,
  addMember,
  getGroupExpenses,
  addGroupExpense,
} = require('../controllers/groupController');

const router = express.Router();

router.get('/', getGroups);
router.post('/', createGroup);

router.post('/:id/members', addMember);

// Group expenses
router.get('/:id/expenses', getGroupExpenses);
router.post('/:id/expenses', addGroupExpense);

module.exports = router;