const PurchaseOrder = require('../models/PurchaseOrder');
const Inventory = require('../models/inventory.model');
const Expense = require('../models/Expense');
const Ledger = require('../models/Ledger');
const mongoose = require('mongoose');
const { increaseStock } = require('../services/inventory.service');

const calculateTotal = (items = []) => {
  return items.reduce((sum, item) => sum + Number(item.total || 0), 0);
};

exports.createPO = async (req, res) => {
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    const supplierName = String(req.body?.supplierName || '').trim();
    const itemsInput = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!supplierName) return res.status(400).json({ message: 'supplierName is required' });
    if (!itemsInput.length) return res.status(400).json({ message: 'At least one item is required' });

    const items = [];
    for (const item of itemsInput) {
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      if (!item.itemId) return res.status(400).json({ message: 'Each item requires itemId' });
      if (!Number.isFinite(quantity) || quantity <= 0) {
        return res.status(400).json({ message: 'Item quantity must be greater than 0' });
      }
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({ message: 'Item price must be a non-negative number' });
      }

      const exists = await Inventory.exists({
        _id: item.itemId,
        businessId,
        isDeleted: false,
      });
      if (!exists) return res.status(404).json({ message: 'One or more inventory items not found' });

      items.push({
        itemId: item.itemId,
        quantity,
        price,
        total: quantity * price,
      });
    }

    const totalAmount = calculateTotal(items);

    const po = await PurchaseOrder.create({
      supplierName,
      partyId: req.body?.partyId || null,
      businessId,
      userId,
      items,
      totalAmount,
      status: 'PENDING',
    });
    res.status(201).json(po);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to create PO' });
  }
};

exports.getPOs = async (req, res) => {
  try {
    const pos = await PurchaseOrder.find({ businessId: req.user.businessId })
      .populate('items.itemId', 'name sku unit currentStock')
      .sort({ createdAt: -1 });
    res.json(pos);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch POs' });
  }
};

exports.getPOById = async (req, res) => {
  try {
    const po = await PurchaseOrder.findOne({
      _id: req.params.id,
      businessId: req.user.businessId,
    }).populate('items.itemId', 'name sku unit currentStock');

    if (!po) return res.status(404).json({ message: 'Purchase order not found' });
    res.json(po);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to fetch PO' });
  }
};

exports.completePO = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const businessId = req.user.businessId;
    const userId = req.user.userId;

    let updated;
    await session.withTransaction(async () => {
      const po = await PurchaseOrder.findOne({
        _id: req.params.id,
        businessId,
      }).session(session);

      if (!po) {
        const err = new Error('Purchase order not found');
        err.statusCode = 404;
        throw err;
      }

      if (po.status === 'CANCELLED') {
        const err = new Error('Cancelled purchase order cannot be completed');
        err.statusCode = 409;
        throw err;
      }
      if (po.status === 'COMPLETED') {
        const err = new Error('Purchase order already completed');
        err.statusCode = 409;
        throw err;
      }

      for (const line of po.items) {
        await increaseStock({
          businessId,
          itemId: line.itemId,
          quantity: line.quantity,
          createdBy: userId,
          note: `PO ${po._id} completed`,
          session,
        });
      }

      const [expense] = await Expense.create(
        [{
          businessId,
          userId,
          category: 'Inventory Purchase',
          description: `Purchase Order ${po._id} completed`,
          amount: Number(po.totalAmount || 0),
          paymentStatus: 'Pending',
        }],
        { session }
      );

      const [ledgerEntry] = await Ledger.create(
        [{
          businessId,
          date: new Date(),
          type: 'DEBIT',
          amount: Number(po.totalAmount || 0),
          partyName: po.supplierName || 'Inventory Supplier',
          referenceType: 'INVENTORY',
          referenceId: po._id,
          description: `Purchase Order ${po._id} completed`,
        }],
        { session }
      );

      po.status = 'COMPLETED';
      po.expenseId = expense._id;
      po.ledgerEntryId = ledgerEntry._id;
      await po.save({ session });
      updated = po;
    });

    const result = await PurchaseOrder.findById(updated._id).populate('items.itemId', 'name sku unit currentStock');
    res.json(result);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || 'Failed to complete PO' });
  } finally {
    session.endSession();
  }
};

exports.cancelPO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findOne({
      _id: req.params.id,
      businessId: req.user.businessId,
    });

    if (!po) return res.status(404).json({ message: 'Purchase order not found' });
    if (po.status === 'COMPLETED') {
      return res.status(409).json({ message: 'Completed purchase order cannot be cancelled' });
    }
    if (po.status === 'CANCELLED') {
      return res.status(409).json({ message: 'Purchase order already cancelled' });
    }

    po.status = 'CANCELLED';
    await po.save();
    res.json(po);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Failed to cancel PO' });
  }
};
