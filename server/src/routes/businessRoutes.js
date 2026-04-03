const express = require('express');
const { createBusiness, getBusinesses, getYearlySales } = require('../controllers/businessController');
const verifyToken = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', verifyToken, createBusiness);
router.get('/', verifyToken, getBusinesses);
router.get('/:id/yearly-sales', verifyToken, getYearlySales);

module.exports = router;
