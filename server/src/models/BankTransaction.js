const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const bankTransactionSchema = new mongoose.Schema({
  ...commonFields,
  type: {
    type: String,
    enum: ["Receipt", "Payment"]
  },
  amount: Number,
  referenceType: {
    type: String,
    enum: ["SalesInvoice", "PurchaseBill", "Expense", "Direct"]
  },
  referenceId: mongoose.Schema.Types.ObjectId,
}, { timestamps: true });

module.exports = mongoose.model('BankTransaction', bankTransactionSchema);
