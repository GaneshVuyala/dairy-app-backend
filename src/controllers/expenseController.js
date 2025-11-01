const Expense = require('../models/expenseModel');

/**
 * @route   POST /api/expenses
 * @desc    Add a new expense
 */
exports.addExpense = async (req, res) => {
  try {
    // MODIFIED: Removed 'payee' from destructuring
    const { date, category, amount, description } = req.body;

    // Basic validation
    // MODIFIED: Removed 'payee' from validation
    if (!date || !category || !amount) {
      return res.status(400).json({ message: 'Date, category, and amount are required.' });
    }

    // MODIFIED: Removed 'payee' from new object
    const newExpense = new Expense({
      date,
      category,
      amount,
      description: description || ''
    });

    const expense = await newExpense.save();
    res.status(201).json(expense); // 201 Created
  } catch (error) {
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(val => val.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    console.error('Error adding expense:', error);
    res.status(500).json({ message: 'Server Error: Could not add expense.' });
  }
};

/**
 * @route   GET /api/expenses
 * @desc    Get expenses within a date range (or all expenses)
 */
exports.getExpenses = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = {};

    // If startDate and endDate are provided, build the date range query
    if (startDate && endDate) {
      // Ensure dates are parsed correctly and set to start/end of day for full coverage
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0); // Start of the day

      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // End of the day

      query.date = {
        $gte: start,
        $lte: end
      };
    }

    // Find expenses based on the query, sort by date descending (newest first)
    const expenses = await Expense.find(query).sort({ date: -1 });

    res.status(200).json(expenses);
  } catch (error) {
    console.error('Error fetching expenses:', error);
    res.status(500).json({ message: 'Server Error: Could not fetch expenses.' });
  }
};

