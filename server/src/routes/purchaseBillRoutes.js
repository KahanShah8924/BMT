const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createPurchaseBill, getPurchaseBills } = require('../controllers/purchaseBillController');

router.use(verifyToken);
router.post('/', createPurchaseBill);
router.get('/', getPurchaseBills);

module.exports = router;
