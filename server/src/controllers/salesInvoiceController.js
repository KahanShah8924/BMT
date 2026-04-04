const SalesInvoice = require('../models/SalesInvoice');

const calculateTotal = (items) => {
  if (!items) return 0;
  return items.reduce((sum, item) => sum + item.quantity * item.price, 0);
};

exports.createInvoice = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const items = req.body.items || [];
    const totalAmount = calculateTotal(items);

    const invoice = await SalesInvoice.create({
      ...req.body,
      businessId,
      userId,
      items,
      totalAmount,
      paidAmount: 0,
      remainingAmount: totalAmount,
      status: 'Unpaid',
    });
    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create Sales Invoice' });
  }
};

exports.getInvoices = async (req, res) => {
  try {
    const invoices = await SalesInvoice.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch Sales Invoices' });
  }
};
