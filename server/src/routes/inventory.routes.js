const express = require('express');
const verifyToken = require('../middlewares/authMiddleware');
const {
  createInventoryItem,
  getInventoryItems,
  getInventoryItemById,
  updateInventoryItem,
  softDeleteInventoryItem,
  createStockTransaction,
  getStockHistory,
} = require('../controllers/inventory.controller');

const router = express.Router();

router.use(verifyToken);

router.post('/stock', createStockTransaction);
router.get('/stock/history', getStockHistory);

router.post('/', createInventoryItem);
router.get('/', getInventoryItems);
router.get('/:id', getInventoryItemById);
router.put('/:id', updateInventoryItem);
router.delete('/:id', softDeleteInventoryItem);

module.exports = router;
