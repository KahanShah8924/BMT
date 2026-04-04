const PurchaseBill = require('../models/PurchaseBill');
const { createPurchaseBill } = require('../services/purchaseBillService');

exports.createPurchaseBill = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const bill = await createPurchaseBill({ businessId, userId, body: req.body });

    res.status(201).json(bill);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to create Purchase Bill' });
  }
};

exports.getPurchaseBills = async (req, res) => {
  try {
    const bills = await PurchaseBill.find({ businessId: req.user.businessId })
      .populate('linkedPO')
      .sort({ createdAt: -1 });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch Purchase Bills' });
  }
};
