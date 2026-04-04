const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const salesInvoiceSchema = new mongoose.Schema({
  ...commonFields,
  customerName: String,
  items: Array,
  totalAmount: Number,
  paidAmount: { type: Number, default: 0 },
  remainingAmount: Number,
  status: {
    type: String,
    enum: ["Unpaid", "Paid"],
    default: "Unpaid"
  }
}, { timestamps: true });

module.exports = mongoose.model('SalesInvoice', salesInvoiceSchema);
