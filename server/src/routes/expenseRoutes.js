const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createExpense, getExpenses } = require('../controllers/expenseController');

router.use(verifyToken);
router.post('/', createExpense);
router.get('/', getExpenses);

module.exports = router;
