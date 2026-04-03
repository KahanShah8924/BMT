const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const purchaseOrderSchema = new mongoose.Schema({
  ...commonFields,
  supplierName: String,
  items: [
    {
      name: String,
      quantity: Number,
      price: Number,
    }
  ],
  totalAmount: Number,
  status: {
    type: String,
    enum: ["Pending", "Completed"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model('PurchaseOrder', purchaseOrderSchema);
