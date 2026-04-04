const BankTransaction = require('../models/BankTransaction');
const Expense = require('../models/Expense');
const { recordPurchaseBillPayment } = require('../services/purchaseBillService');
const { applyBankReceiptAgainstSalesDoc } = require('../services/bankReceiptInvoiceService');

exports.createReceipt = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    const { referenceType, referenceId } = req.body;

    if (referenceId && referenceType !== 'Direct') {
      const result = await applyBankReceiptAgainstSalesDoc({
        businessId,
        userId,
        referenceId,
        amount: req.body.amount,
        bankBody: req.body,
      });
      return res.status(201).json(result.bankTransaction);
    }

    const txn = await BankTransaction.create({
      ...req.body,
      businessId,
      userId,
      type: "Receipt"
    });

    res.status(201).json(txn);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to process receipt' });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    if (req.body.referenceType === 'PurchaseBill') {
      const billId = req.body.billId || req.body.referenceId;
      const result = await recordPurchaseBillPayment({
        businessId,
        userId,
        billId,
        amount: req.body.amount,
        bankBody: {
          ...req.body,
          referenceType: undefined,
          referenceId: undefined,
          billId: undefined,
          amount: undefined,
          type: undefined,
          businessId: undefined,
          userId: undefined,
        },
      });
      return res.status(201).json(result.bankTransaction);
    }

    const txn = await BankTransaction.create({
      ...req.body,
      businessId,
      userId,
      type: "Payment"
    });

    if (req.body.referenceType === "Expense" && req.body.referenceId) {
      await Expense.findOneAndUpdate(
        { _id: req.body.referenceId, businessId },
        { paymentStatus: "Paid" }
      );
    }

    res.status(201).json(txn);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to process payment' });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const txns = await BankTransaction.find({ businessId: req.user.businessId }).sort({ createdAt: -1 });
    res.json(txns);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch transactions' });
  }
};
