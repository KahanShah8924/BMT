const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const purchaseOrderSchema = new mongoose.Schema({
  ...commonFields,
  supplierName: String,
  partyId: { type: mongoose.Schema.Types.ObjectId, default: null },
  items: [
    {
      itemId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Inventory',
        required: true,
      },
      quantity: { type: Number, required: true, min: 0 },
      price: { type: Number, required: true, min: 0 },
      total: { type: Number, required: true, min: 0 },
    }
  ],
  totalAmount: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["PENDING", "COMPLETED", "CANCELLED"],
    default: "PENDING"
  },
  expenseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense', default: null },
  ledgerEntryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ledger', default: null },
}, { timestamps: true });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
