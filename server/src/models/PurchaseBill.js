const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const purchaseBillSchema = new mongoose.Schema({
  ...commonFields,
  supplierName: String,
  /** Normalized party key; matches Ledger.partyName (falls back to supplierName when absent). */
  partyName: { type: String, trim: true },
  linkedPO: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "PurchaseOrder"
  },
  items: [
    {
      itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        default: null,
      },
      name: { type: String, required: true },
      quantity: { type: Number, required: true, min: 0 },
      price: { type: Number, required: true, min: 0 },
    }
  ],
  totalAmount: Number,
  paidAmount: {
    type: Number,
    default: 0,
  },
  remainingAmount: Number,
  status: {
    type: String,
    enum: ["Unpaid", "Paid"],
    default: "Unpaid"
  }
}, { timestamps: true });

module.exports = mongoose.model('PurchaseBill', purchaseBillSchema);
