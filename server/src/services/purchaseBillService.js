const mongoose = require('mongoose');
const PurchaseBill = require('../models/PurchaseBill');
const PurchaseOrder = require('../models/PurchaseOrder');
const Ledger = require('../models/Ledger');
const BankTransaction = require('../models/BankTransaction');
const { increaseStock } = require('./inventory.service');

function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

function calculateTotal(items) {
  if (!Array.isArray(items)) return 0;
  return items.reduce((sum, item) => sum + Number(item.quantity) * Number(item.price), 0);
}

function partyNameFromBody(body) {
  const raw = body?.partyName ?? body?.supplierName ?? '';
  return String(raw).trim();
}

async function createPurchaseBill({ businessId, userId, body }) {
  const items = Array.isArray(body?.items) ? body.items : [];
  const totalAmount = round2(calculateTotal(items));
  const partyName = partyNameFromBody(body);
  if (!partyName) {
    const err = new Error('supplierName or partyName is required');
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  try {
    let created;

    await session.withTransaction(async () => {
      const [doc] = await PurchaseBill.create(
        [
          {
            linkedPO: body?.linkedPO || undefined,
            supplierName: body?.supplierName != null ? String(body.supplierName).trim() : partyName,
            partyName,
            businessId,
            userId,
            items,
            totalAmount,
            paidAmount: 0,
            remainingAmount: totalAmount,
            status: 'Unpaid',
          },
        ],
        { session }
      );
      created = doc;

      await Ledger.create(
        [
          {
            businessId,
            date: new Date(),
            type: 'DEBIT',
            amount: totalAmount,
            partyName,
            referenceType: 'PURCHASE_BILL',
            referenceId: doc._id,
            description: 'Purchase Bill Created',
          },
        ],
        { session }
      );

      if (doc.linkedPO) {
        await PurchaseOrder.findByIdAndUpdate(doc.linkedPO, { status: 'COMPLETED' }, { session });
      }

      for (const item of items) {
        if (item.itemId) {
          await increaseStock({
            businessId,
            itemId: item.itemId,
            quantity: item.quantity,
            createdBy: userId,
            note: `Purchase Bill ${doc._id} created`,
            session,
          });
        }
      }
    });

    return created;
  } finally {
    session.endSession();
  }
}

function normalizeBillAmounts(bill) {
  const total = round2(bill.totalAmount);
  const paid = round2(bill.paidAmount ?? 0);
  let remaining = bill.remainingAmount;
  if (remaining === undefined || remaining === null) {
    remaining = round2(total - paid);
  } else {
    remaining = round2(remaining);
  }
  return { total, paid, remaining };
}

async function recordPurchaseBillPayment({ businessId, userId, billId, amount, bankBody = {} }) {
  const pay = round2(amount);
  if (!billId) {
    const err = new Error('billId (or referenceId) is required');
    err.statusCode = 400;
    throw err;
  }
  if (!Number.isFinite(pay) || pay <= 0) {
    const err = new Error('Invalid payment amount');
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  try {
    let updatedBill;
    let bankTxn;

    await session.withTransaction(async () => {
      const bill = await PurchaseBill.findOne({ _id: billId, businessId }).session(session);
      if (!bill) {
        const err = new Error('Purchase Bill not found');
        err.statusCode = 404;
        throw err;
      }

      const { total, paid, remaining } = normalizeBillAmounts(bill);
      const partyName = (bill.partyName || bill.supplierName || '').trim();

      if (round2(paid + pay) > total) {
        const err = new Error('Payment exceeds total bill amount');
        err.statusCode = 400;
        throw err;
      }

      const newPaid = round2(paid + pay);
      const newRemaining = round2(total - newPaid);
      bill.paidAmount = newPaid;
      bill.remainingAmount = newRemaining;
      bill.status = newRemaining <= 0 ? 'Paid' : 'Unpaid';
      await bill.save({ session });
      updatedBill = bill;

      await Ledger.create(
        [
          {
            businessId,
            date: new Date(),
            type: 'CREDIT',
            amount: pay,
            partyName: partyName || undefined,
            referenceType: 'BANK_PAYMENT',
            referenceId: bill._id,
            description: 'Bank Payment — Purchase Bill',
          },
        ],
        { session }
      );

      bankTxn = await BankTransaction.create(
        [
          {
            ...bankBody,
            businessId,
            userId,
            type: 'Payment',
            amount: pay,
            referenceType: 'PurchaseBill',
            referenceId: bill._id,
          },
        ],
        { session }
      );
      bankTxn = bankTxn[0];
    });

    return {
      message: 'Payment recorded successfully',
      bill: updatedBill,
      bankTransaction: bankTxn,
      remainingAmount: updatedBill.remainingAmount,
    };
  } finally {
    session.endSession();
  }
}

module.exports = {
  createPurchaseBill,
  recordPurchaseBillPayment,
  calculateTotal,
};
