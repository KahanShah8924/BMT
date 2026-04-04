const { recordPurchaseBillPayment } = require('../services/purchaseBillService');

/**
 * Records a bank outflow against a purchase bill (supplier payment).
 * Body: { billId, amount } — billId is the purchase bill _id.
 */
exports.createBankReceipt = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    const { billId, amount } = req.body;

    const result = await recordPurchaseBillPayment({
      businessId,
      userId,
      billId,
      amount,
      bankBody: {},
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(err.statusCode || 500).json({ message: err.message || 'Failed to record payment' });
  }
};
