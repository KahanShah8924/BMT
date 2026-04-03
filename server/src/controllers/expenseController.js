const Expense = require('../models/Expense');

exports.createExpense = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const expense = await Expense.create({
      ...req.body,
      businessId,
      userId
    });
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create expense' });
  }
};

exports.getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch expenses' });
  }
};
