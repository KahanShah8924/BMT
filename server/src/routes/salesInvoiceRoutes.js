const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createInvoice, getInvoices } = require('../controllers/salesInvoiceController');

router.use(verifyToken);
router.post('/', createInvoice);
router.get('/', getInvoices);

module.exports = router;
