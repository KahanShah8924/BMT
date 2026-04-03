const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const purchaseBillSchema = new mongoose.Schema({
  ...commonFields,
  supplierName: String,
  linkedPO: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PurchaseOrder"
  },
  items: Array,
  totalAmount: Number,
  status: {
    type: String,
    enum: ["Unpaid", "Paid"],
    default: "Unpaid"
  }
}, { timestamps: true });

module.exports = mongoose.model('PurchaseBill', purchaseBillSchema);
