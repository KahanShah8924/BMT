const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authMiddleware');
const {
  createPO,
  getPOs,
  getPOById,
  completePO,
  cancelPO,
} = require('../controllers/purchaseOrderController');

router.use(verifyToken);
router.post('/', createPO);
router.get('/', getPOs);
router.get('/:id', getPOById);
router.patch('/:id/complete', completePO);
router.patch('/:id/cancel', cancelPO);

module.exports = router;
