const PurchaseBill = require('../models/PurchaseBill');
const PurchaseOrder = require('../models/PurchaseOrder');

const calculateTotal = (items) => {
  if (!items) return 0;
  return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
};

exports.createPurchaseBill = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const items = req.body.items || [];
    const totalAmount = calculateTotal(items);

    const bill = await PurchaseBill.create({
      ...req.body,
      businessId,
      userId,
      items,
      totalAmount
    });

    if (bill.linkedPO) {
      await PurchaseOrder.findByIdAndUpdate(bill.linkedPO, {
        status: "Completed"
      });
    }

    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create Purchase Bill' });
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
