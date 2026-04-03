const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const { createPO, getPOs } = require('../controllers/purchaseOrderController');

router.use(verifyToken);
router.post('/', createPO);
router.get('/', getPOs);

module.exports = router;
