const BankTransaction = require('../models/BankTransaction');
const SalesInvoice = require('../models/SalesInvoice');
const Invoice = require('../models/Invoice'); // Using existing Invoice just in case
const PurchaseBill = require('../models/PurchaseBill');
const Expense = require('../models/Expense');

exports.createReceipt = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const txn = await BankTransaction.create({
      ...req.body,
      businessId,
      userId,
      type: "Receipt"
    });

    if (req.body.referenceType === "SalesInvoice" && req.body.referenceId) {
      // Allow updating either our new SalesInvoice schema or old Invoice schema
      let updated = await SalesInvoice.findOneAndUpdate(
        { _id: req.body.referenceId, businessId },
        { status: "Paid" }
      );
      if (!updated) {
        await Invoice.findOneAndUpdate(
          { _id: req.body.referenceId, businessId },
          { status: "PAID" }
        );
      }
    }

    res.status(201).json(txn);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to process receipt' });
  }
};

exports.createPayment = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const txn = await BankTransaction.create({
      ...req.body,
      businessId,
      userId,
      type: "Payment"
    });

    if (req.body.referenceType === "PurchaseBill" && req.body.referenceId) {
      await PurchaseBill.findOneAndUpdate(
        { _id: req.body.referenceId, businessId },
        { status: "Paid" }
      );
    }

    if (req.body.referenceType === "Expense" && req.body.referenceId) {
      await Expense.findOneAndUpdate(
        { _id: req.body.referenceId, businessId },
        { paymentStatus: "Paid" }
      );
    }

    res.status(201).json(txn);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to process payment' });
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
