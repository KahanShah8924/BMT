const mongoose = require('mongoose');
const Inventory = require('../models/inventory.model');
const StockTransaction = require('../models/stockTransaction.model');
const Ledger = require('../models/Ledger');
const Expense = require('../models/Expense');

function parseNonNegativeNumber(value, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function parseBoolean(value, fallback = false) {
  if (value === undefined || value === null) return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return value.toLowerCase() === 'true';
  return Boolean(value);
}

function normalizeType(type) {
  return String(type || '').trim().toUpperCase();
}

function inventoryFilter(businessId) {
  return { businessId, isDeleted: false };
}

exports.createInventoryItem = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    const {
      name,
      sku,
      category,
      quantity,
      unit,
      costPrice,
      sellingPrice,
      lowStockThreshold,
    } = req.body || {};

    if (!String(name || '').trim()) {
      return res.status(400).json({ message: 'name is required' });
    }

    const parsedQuantity = parseNonNegativeNumber(quantity, 0);
    const parsedCostPrice = parseNonNegativeNumber(costPrice, 0);
    const parsedSellingPrice = parseNonNegativeNumber(sellingPrice, 0);
    const parsedLowThreshold = parseNonNegativeNumber(lowStockThreshold, 0);
    if (
      parsedQuantity === null ||
      parsedCostPrice === null ||
      parsedSellingPrice === null ||
      parsedLowThreshold === null
    ) {
      return res.status(400).json({ message: 'quantity/prices/threshold must be non-negative numbers' });
    }

    const item = await Inventory.create({
      businessId,
      createdBy: userId,
      name: String(name).trim(),
      sku: sku ? String(sku).trim() : null,
      category: category ? String(category).trim() : '',
      quantity: parsedQuantity,
      unit: unit ? String(unit).trim() : 'pcs',
      costPrice: parsedCostPrice,
      sellingPrice: parsedSellingPrice,
      lowStockThreshold: parsedLowThreshold,
    });

    return res.status(201).json(item);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'SKU already exists for this business' });
    }
    return res.status(500).json({ message: error.message || 'Failed to create inventory item' });
  }
};

exports.getInventoryItems = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const search = String(req.query?.search || '').trim();
    const category = String(req.query?.category || '').trim();
    const lowStockOnly = parseBoolean(req.query?.lowStockOnly, false);

    const filter = inventoryFilter(businessId);
    if (category) filter.category = category;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
      ];
    }

    let items = await Inventory.find(filter).sort({ createdAt: -1 });
    if (lowStockOnly) {
      items = items.filter((item) => Number(item.quantity || 0) <= Number(item.lowStockThreshold || 0));
    }

    return res.json(items);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch inventory items' });
  }
};

exports.getInventoryItemById = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const item = await Inventory.findOne({
      _id: req.params.id,
      ...inventoryFilter(businessId),
    });

    if (!item) return res.status(404).json({ message: 'Inventory item not found' });
    return res.json(item);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch inventory item' });
  }
};

exports.updateInventoryItem = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const item = await Inventory.findOne({
      _id: req.params.id,
      ...inventoryFilter(businessId),
    });
    if (!item) return res.status(404).json({ message: 'Inventory item not found' });

    const updates = { ...req.body };
    const numberFields = ['costPrice', 'sellingPrice', 'lowStockThreshold', 'quantity'];
    for (const field of numberFields) {
      if (field in updates) {
        const parsed = parseNonNegativeNumber(updates[field], 0);
        if (parsed === null) {
          return res.status(400).json({ message: `${field} must be a non-negative number` });
        }
        updates[field] = parsed;
      }
    }

    if ('name' in updates && !String(updates.name || '').trim()) {
      return res.status(400).json({ message: 'name cannot be empty' });
    }

    if ('name' in updates) updates.name = String(updates.name).trim();
    if ('sku' in updates) updates.sku = updates.sku ? String(updates.sku).trim() : null;
    if ('category' in updates) updates.category = updates.category ? String(updates.category).trim() : '';
    if ('unit' in updates) updates.unit = updates.unit ? String(updates.unit).trim() : 'pcs';

    const updated = await Inventory.findOneAndUpdate(
      { _id: req.params.id, ...inventoryFilter(businessId) },
      { $set: updates },
      { new: true }
    );

    return res.json(updated);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'SKU already exists for this business' });
    }
    return res.status(500).json({ message: error.message || 'Failed to update inventory item' });
  }
};

exports.softDeleteInventoryItem = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const updated = await Inventory.findOneAndUpdate(
      { _id: req.params.id, ...inventoryFilter(businessId) },
      { $set: { isDeleted: true } },
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: 'Inventory item not found' });
    return res.json({ message: 'Inventory item deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete inventory item' });
  }
};

exports.createStockTransaction = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;
    const {
      itemId,
      type,
      quantity,
      note,
      allowNegativeStock,
      linkLedger,
      ledgerDate,
      ledgerAmount,
      partyName,
      expensePayload,
    } = req.body || {};

    if (!itemId) return res.status(400).json({ message: 'itemId is required' });
    const txType = normalizeType(type);
    if (!['ADD', 'REMOVE', 'ADJUST'].includes(txType)) {
      return res.status(400).json({ message: 'type must be ADD, REMOVE, or ADJUST' });
    }

    const parsedQuantity = parseNonNegativeNumber(quantity, null);
    if (parsedQuantity === null || parsedQuantity <= 0) {
      return res.status(400).json({ message: 'quantity must be a positive number' });
    }

    let createdTransaction;
    let ledgerEntry = null;
    let expenseEntry = null;
    let updatedItem = null;

    await session.withTransaction(async () => {
      const item = await Inventory.findOne({
        _id: itemId,
        ...inventoryFilter(businessId),
      }).session(session);

      if (!item) {
        const err = new Error('Inventory item not found');
        err.statusCode = 404;
        throw err;
      }

      const currentQty = Number(item.quantity || 0);
      let nextQty = currentQty;
      if (txType === 'ADD') nextQty = currentQty + parsedQuantity;
      if (txType === 'REMOVE') nextQty = currentQty - parsedQuantity;
      if (txType === 'ADJUST') nextQty = parsedQuantity;

      if (!parseBoolean(allowNegativeStock, false) && nextQty < 0) {
        const err = new Error('Insufficient stock: negative stock not allowed');
        err.statusCode = 400;
        throw err;
      }

      item.quantity = nextQty;
      await item.save({ session });
      updatedItem = item;

      if (parseBoolean(linkLedger, false)) {
        const amountToUse =
          parseNonNegativeNumber(ledgerAmount, null) ??
          (txType === 'REMOVE' ? Number(item.sellingPrice || 0) * parsedQuantity : Number(item.costPrice || 0) * parsedQuantity);

        if (!Number.isFinite(amountToUse) || amountToUse < 0) {
          const err = new Error('Invalid ledger amount');
          err.statusCode = 400;
          throw err;
        }

        const referenceType = txType === 'REMOVE' ? 'INVOICE' : 'EXPENSE';
        const flowType = txType === 'REMOVE' ? 'CREDIT' : 'DEBIT';
        const defaultParty = txType === 'REMOVE' ? 'Inventory Sale' : 'Inventory Purchase';

        const [createdLedger] = await Ledger.create(
          [
            {
              businessId,
              date: ledgerDate ? new Date(ledgerDate) : new Date(),
              type: flowType,
              amount: amountToUse,
              partyName: String(partyName || defaultParty).trim(),
              referenceType,
              description: note ? String(note).trim() : `Inventory ${txType.toLowerCase()} - ${item.name}`,
            },
          ],
          { session }
        );
        ledgerEntry = createdLedger;
      }

      if (txType === 'ADD' && expensePayload && typeof expensePayload === 'object') {
        const expenseAmount = parseNonNegativeNumber(
          expensePayload.amount,
          parseNonNegativeNumber(ledgerAmount, null) ?? Number(item.costPrice || 0) * parsedQuantity
        );
        if (!Number.isFinite(expenseAmount) || expenseAmount < 0) {
          const err = new Error('Invalid expense amount');
          err.statusCode = 400;
          throw err;
        }

        const [createdExpense] = await Expense.create(
          [
            {
              businessId,
              userId,
              category: String(expensePayload.category || 'Inventory').trim(),
              description: String(
                expensePayload.description ||
                  note ||
                  `Inventory restock for ${item.name}`
              ).trim(),
              amount: expenseAmount,
              paymentStatus: expensePayload.paymentStatus || 'Pending',
            },
          ],
          { session }
        );
        expenseEntry = createdExpense;
      }

      const [tx] = await StockTransaction.create(
        [
          {
            businessId,
            createdBy: userId,
            itemId: item._id,
            type: txType,
            quantity: parsedQuantity,
            note: note ? String(note).trim() : '',
            previousQuantity: currentQty,
            newQuantity: nextQty,
            linkedLedgerEntryId: ledgerEntry?._id || null,
            linkedExpenseId: expenseEntry?._id || null,
          },
        ],
        { session }
      );
      createdTransaction = tx;
    });

    return res.status(201).json({
      message: 'Stock transaction recorded successfully',
      item: updatedItem,
      transaction: createdTransaction,
      ledgerEntry,
      expense: expenseEntry,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to record stock transaction',
    });
  } finally {
    session.endSession();
  }
};

exports.getStockHistory = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const itemId = req.query?.itemId;

    const filter = { businessId };
    if (itemId) filter.itemId = itemId;

    const history = await StockTransaction.find(filter)
      .populate('itemId', 'name sku unit')
      .sort({ createdAt: -1 });

    return res.json(history);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch stock history' });
  }
};
