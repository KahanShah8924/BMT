const mongoose = require('mongoose');
const Invoice = require('../models/Invoice');
const SalesInvoice = require('../models/SalesInvoice');
const Ledger = require('../models/Ledger');
const BankTransaction = require('../models/BankTransaction');
const { buildInvoiceLedgerDescription } = require('./invoiceService');

function round2(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * 100) / 100;
}

async function recordBankReceiptForInvoice({ businessId, userId, invoice, amount, bankBody }) {
  const pay = round2(amount);
  if (!Number.isFinite(pay) || pay <= 0) {
    const err = new Error('Invalid receipt amount');
    err.statusCode = 400;
    throw err;
  }

  const outstanding = round2(invoice.finalPayableAmount);
  if (pay > outstanding + 0.005) {
    const err = new Error('Receipt amount exceeds amount still payable on this invoice');
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  let bankTxn;

  try {
    await session.withTransaction(async () => {
      const inv = await Invoice.findOne({
        _id: invoice._id,
        businessId,
        isDeleted: false,
      }).session(session);

      if (!inv) {
        const err = new Error('Invoice not found');
        err.statusCode = 404;
        throw err;
      }

      const out = round2(inv.finalPayableAmount);
      if (pay > out + 0.005) {
        const err = new Error('Receipt amount exceeds amount still payable on this invoice');
        err.statusCode = 400;
        throw err;
      }

      inv.paidAmount = round2(inv.paidAmount + pay);
      inv.finalPayableAmount = round2(out - pay);
      if (inv.finalPayableAmount <= 0.005) {
        inv.finalPayableAmount = 0;
        inv.status = 'PAID';
      }
      await inv.save({ session });

      const customerName = String(inv.customerDetails?.name || '').trim();

      await Ledger.create(
        [
          {
            businessId,
            date: new Date(),
            type: 'DEBIT',
            amount: pay,
            partyName: customerName || undefined,
            referenceType: 'INVOICE',
            referenceId: inv._id,
            description: buildInvoiceLedgerDescription(
              inv.invoiceNumber,
              customerName,
              'Bank receipt'
            ),
          },
        ],
        { session }
      );

      const [doc] = await BankTransaction.create(
        [
          {
            ...bankBody,
            businessId,
            userId,
            type: 'Receipt',
            amount: pay,
            referenceType: 'SalesInvoice',
            referenceId: inv._id,
          },
        ],
        { session }
      );
      bankTxn = doc;
    });

    return { bankTransaction: bankTxn, invoiceUpdated: true };
  } finally {
    session.endSession();
  }
}

function normalizeSalesInvoicePaid(si) {
  const total = round2(si.totalAmount);
  let paid = round2(si.paidAmount);
  if (!Number.isFinite(paid) || si.paidAmount === undefined || si.paidAmount === null) {
    paid = si.status === 'Paid' ? total : 0;
  }
  return { total, paid };
}

async function recordBankReceiptForSalesInvoice({ businessId, userId, salesInvoice, amount, bankBody }) {
  const pay = round2(amount);
  if (!Number.isFinite(pay) || pay <= 0) {
    const err = new Error('Invalid receipt amount');
    err.statusCode = 400;
    throw err;
  }

  const session = await mongoose.startSession();
  let bankTxn;

  try {
    await session.withTransaction(async () => {
      const si = await SalesInvoice.findOne({ _id: salesInvoice._id, businessId }).session(session);
      if (!si) {
        const err = new Error('Sales invoice not found');
        err.statusCode = 404;
        throw err;
      }

      const { total, paid: prevPaid } = normalizeSalesInvoicePaid(si);
      const remaining = round2(total - prevPaid);
      if (pay > remaining + 0.005) {
        const err = new Error('Receipt amount exceeds balance on this sales invoice');
        err.statusCode = 400;
        throw err;
      }

      const newPaid = round2(prevPaid + pay);
      const newRemaining = round2(total - newPaid);
      si.paidAmount = newPaid;
      si.remainingAmount = newRemaining;
      si.status = newRemaining <= 0.005 ? 'Paid' : 'Unpaid';
      await si.save({ session });

      const [doc] = await BankTransaction.create(
        [
          {
            ...bankBody,
            businessId,
            userId,
            type: 'Receipt',
            amount: pay,
            referenceType: 'SalesInvoice',
            referenceId: si._id,
          },
        ],
        { session }
      );
      bankTxn = doc;
    });

    return { bankTransaction: bankTxn, invoiceUpdated: true };
  } finally {
    session.endSession();
  }
}

/**
 * Resolves Invoice (primary) or SalesInvoice by id and records a partial or full bank receipt.
 */
async function applyBankReceiptAgainstSalesDoc({ businessId, userId, referenceId, amount, bankBody }) {
  if (!referenceId) {
    const err = new Error('referenceId is required');
    err.statusCode = 400;
    throw err;
  }

  const inv = await Invoice.findOne({ _id: referenceId, businessId, isDeleted: false });
  if (inv) {
    return recordBankReceiptForInvoice({
      businessId,
      userId,
      invoice: inv,
      amount,
      bankBody: sanitizeBankBody(bankBody),
    });
  }

  const si = await SalesInvoice.findOne({ _id: referenceId, businessId });
  if (si) {
    return recordBankReceiptForSalesInvoice({
      businessId,
      userId,
      salesInvoice: si,
      amount,
      bankBody: sanitizeBankBody(bankBody),
    });
  }

  const err = new Error('Invoice not found for this receipt');
  err.statusCode = 404;
  throw err;
}

function sanitizeBankBody(body) {
  if (!body || typeof body !== 'object') return {};
  const { businessId, userId, type, amount, referenceType, referenceId, ...rest } = body;
  return rest;
}

module.exports = {
  applyBankReceiptAgainstSalesDoc,
  recordBankReceiptForInvoice,
  recordBankReceiptForSalesInvoice,
};
