const mongoose = require('mongoose');

const commonFields = {
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
};

const expenseSchema = new mongoose.Schema({
  ...commonFields,
  category: String,
  description: String,
  amount: Number,
  paymentStatus: {
    type: String,
    enum: ["Pending", "Paid"],
    default: "Pending"
  }
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
