const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createReceipt, createPayment, getTransactions } = require('../controllers/bankTransactionController');
const { createBankReceipt } = require('../controllers/bankReceiptController');

router.use(verifyToken);
router.post('/receipt', createReceipt);
router.post('/payment', createPayment);
/** Purchase bill payment: body { billId, amount } (ledger CREDIT + bill paid/remaining update). */
router.post('/purchase-bill-payment', createBankReceipt);
router.get('/', getTransactions);

module.exports = router;
