const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    sku: {
      type: String,
      trim: true,
      default: null,
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    currentStock: {
      type: Number,
      default: 0,
      min: 0,
      alias: 'quantity',
    },
    unit: {
      type: String,
      trim: true,
      default: 'pcs',
    },
    costPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    sellingPrice: {
      type: Number,
      default: 0,
      min: 0,
    },
    lowStockThreshold: {
      type: Number,
      default: 0,
      min: 0,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

inventorySchema.index(
  { businessId: 1, sku: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sku: { $type: 'string' },
      isDeleted: false,
    },
  }
);

inventorySchema.index({ businessId: 1, name: 1, isDeleted: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);
