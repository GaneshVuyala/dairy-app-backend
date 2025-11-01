const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// @route   POST /api/expenses
// @desc    Add a new expense
router.route('/')
  .post(expenseController.addExpense);

// @route   GET /api/expenses
// @desc    Get expenses (with optional date range query)
router.route('/')
  .get(expenseController.getExpenses);

module.exports = router;
