const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createReceipt, createPayment, getTransactions } = require('../controllers/bankTransactionController');

router.use(verifyToken);
router.post('/receipt', createReceipt);
router.post('/payment', createPayment);
router.get('/', getTransactions);

module.exports = router;
