const PurchaseOrder = require('../models/PurchaseOrder');

const calculateTotal = (items) => {
  if (!items) return 0;
  return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
};

exports.createPO = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    
    const items = req.body.items || [];
    const totalAmount = calculateTotal(items);

    const po = await PurchaseOrder.create({
      ...req.body,
      businessId,
      userId,
      items,
      totalAmount
    });
    res.status(201).json(po);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create PO' });
  }
};

exports.getPOs = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });
    res.json(pos);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch POs' });
  }
};
