const Ledger = require('../models/Ledger');

const FLOW_TYPES = new Set(['DEBIT', 'CREDIT']);
const REFERENCE_TYPES = new Set(['INVOICE', 'MANUAL', 'EXPENSE', 'PURCHASE_BILL', 'BANK_PAYMENT']);

function normalizeEnum(value) {
  return String(value ?? '').trim().toUpperCase();
}

function assertValid(condition, message, statusCode = 400) {
  if (condition) return;
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
}

function toFlowType(value) {
  const v = normalizeEnum(value);
  assertValid(FLOW_TYPES.has(v), 'type must be DEBIT or CREDIT');
  return v;
}

function toReferenceType(value) {
  const v = normalizeEnum(value);
  assertValid(
    REFERENCE_TYPES.has(v),
    'referenceType must be INVOICE, MANUAL, EXPENSE, PURCHASE_BILL, or BANK_PAYMENT'
  );
  return v;
}

function parseStrictDate(value, fieldName) {
  if (value === undefined || value === null || value === '') return null;

  const d = value instanceof Date ? new Date(value) : new Date(value);
  if (!d || Number.isNaN(d.getTime())) {
    const err = new Error(`${fieldName} must be a valid date`);
    err.statusCode = 400;
    throw err;
  }
  return d;
}

function parseStrictNonNegativeNumber(value, fieldName) {
  const n = Number(value);
  assertValid(Number.isFinite(n) && n >= 0, `${fieldName} must be a non-negative number`);
  return n;
}

function parsePartyName(value) {
  const p = String(value ?? '').trim();
  return p || '';
}

function balanceFromCreditsDebits({ credits, debits }) {
  const c = Number(credits) || 0;
  const d = Number(debits) || 0;
  if (c === d) return { entryType: 'CREDIT', type: 'CREDIT', amount: 0 };
  if (c > d) return { entryType: 'CREDIT', type: 'CREDIT', amount: c - d };
  return { entryType: 'DEBIT', type: 'DEBIT', amount: d - c };
}

function balanceToSignedAmount(balance) {
  const entryType = balance?.entryType;
  const amount = Number(balance?.amount) || 0;
  return entryType === 'DEBIT' ? -amount : amount;
}

async function aggregateCreditsDebits({ match }) {
  const agg = await Ledger.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        credits: { $sum: { $cond: [{ $eq: ['$type', 'CREDIT'] }, '$amount', 0] } },
        debits: { $sum: { $cond: [{ $eq: ['$type', 'DEBIT'] }, '$amount', 0] } },
      },
    },
  ]);
  return agg?.[0] || { credits: 0, debits: 0 };
}

async function createManualLedgerEntry({ businessId, payload }) {
  const date = parseStrictDate(payload?.date, 'date');
  assertValid(!!date, 'date is required');

  const amount = parseStrictNonNegativeNumber(payload?.amount, 'amount');
  const entryType = toFlowType(payload?.type);
  const referenceType = toReferenceType(payload?.referenceType);

  // This endpoint is for manual entries only (not system-generated invoice entries).
  assertValid(
    referenceType === 'MANUAL' || referenceType === 'EXPENSE',
    'referenceType must be MANUAL or EXPENSE for manual ledger entries'
  );

  // Cash-based validation: EXPENSE represents money going out => always DEBIT.
  if (referenceType === 'EXPENSE') {
    assertValid(entryType === 'DEBIT', 'Expense entries must be DEBIT');
  }

  const entry = await Ledger.create({
    businessId,
    date,
    type: entryType,
    amount,
    partyName: payload?.partyName ? String(payload.partyName).trim() : undefined,
    referenceType,
    referenceId: null,
    description: payload?.description ? String(payload.description).trim() : undefined,
  });

  // Normalize response field naming for clients.
  const obj = entry.toObject();
  obj.entryType = obj.type;
  delete obj.type;
  return obj;
}

async function computeOpeningBalance({ businessId, startDate }) {
  const d = parseStrictDate(startDate, 'startDate');
  if (!d) return { entryType: 'CREDIT', amount: 0 };

  const { credits, debits } = await aggregateCreditsDebits({
    match: {
      businessId,
      date: { $lt: d },
    },
  });

  return balanceFromCreditsDebits({ credits, debits });
}

async function getPartyBalance({ businessId, partyName }) {
  const p = parsePartyName(partyName);
  if (!p) return { entryType: 'CREDIT', amount: 0, balanceSigned: 0 };

  const { credits, debits } = await aggregateCreditsDebits({
    match: {
      businessId,
      partyName: p,
    },
  });

  const c = Number(credits) || 0;
  const d = Number(debits) || 0;
  /** Net of DEBIT − CREDIT (owed − paid). Same sign as legacy entryType/amount encoding for mixed ledgers. */
  const balanceSigned = d - c;

  return { ...balanceFromCreditsDebits({ credits, debits }), balanceSigned };
}

async function getOpeningBalance({ businessId, partyName }) {
  // For this cash-based ledger, "opening balance" for a party is the net of all flows recorded so far.
  return getPartyBalance({ businessId, partyName });
}

async function listLedgerEntries({ businessId, query }) {
  const startDate = parseStrictDate(query?.startDate, 'startDate');
  const endDate = parseStrictDate(query?.endDate, 'endDate');
  const party = parsePartyName(query?.party);
  const flowType = query?.type ? normalizeEnum(query?.type) : '';

  if (query?.type && !FLOW_TYPES.has(flowType)) {
    const err = new Error('type filter must be DEBIT or CREDIT');
    err.statusCode = 400;
    throw err;
  }

  const filter = { businessId };

  if (startDate) {
    filter.date = filter.date || {};
    filter.date.$gte = startDate;
  }
  if (endDate) {
    filter.date = filter.date || {};
    filter.date.$lte = endDate;
  }
  if (party) filter.partyName = { $regex: party, $options: 'i' };
  if (flowType) filter.type = flowType;

  // Opening balance is "net flows before the period start".
  const openingBalance = await computeOpeningBalance({
    businessId,
    startDate,
  });
  const openingBalanceSigned = balanceToSignedAmount(openingBalance);

  const entries = await Ledger.find(filter).sort({ date: 1, createdAt: 1 });

  let runningSigned = openingBalanceSigned;
  const withBalance = entries.map((e) => {
    const obj = e.toObject();
    const entryType = obj.type;
    const amt = Number(obj.amount) || 0;

    // Cash-based running net: CREDIT adds, DEBIT subtracts.
    runningSigned += entryType === 'CREDIT' ? amt : -amt;

    // Normalize response field naming for clarity.
    obj.entryType = entryType;
    delete obj.type;
    obj.balanceAfterTransaction = runningSigned;
    return obj;
  });

  return {
    openingBalance,
    openingBalanceSigned,
    entries: withBalance,
  };
}

module.exports = {
  createManualLedgerEntry,
  listLedgerEntries,
  getPartyBalance,
  getOpeningBalance,
  computeOpeningBalance,
};

