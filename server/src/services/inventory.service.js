const Inventory = require('../models/inventory.model');
const StockTransaction = require('../models/stockTransaction.model');

function assertValid(condition, message, statusCode = 400) {
  if (condition) return;
  const err = new Error(message);
  err.statusCode = statusCode;
  throw err;
}

async function createStockTransaction({
  businessId,
  createdBy,
  itemId,
  type,
  quantity,
  note = '',
  previousQuantity,
  newQuantity,
  linkedLedgerEntryId = null,
  linkedExpenseId = null,
  session,
}) {
  const [tx] = await StockTransaction.create(
    [
      {
        businessId,
        createdBy,
        itemId,
        type,
        quantity,
        note,
        previousQuantity,
        newQuantity,
        linkedLedgerEntryId,
        linkedExpenseId,
      },
    ],
    session ? { session } : undefined
  );
  return tx;
}

async function increaseStock({ businessId, itemId, quantity, createdBy, note, session }) {
  const qty = Number(quantity);
  assertValid(Number.isFinite(qty) && qty > 0, 'quantity must be greater than 0');

  const item = await Inventory.findOne({ _id: itemId, businessId, isDeleted: false }).session(session || null);
  assertValid(!!item, 'Inventory item not found', 404);

  const previousQuantity = Number(item.currentStock || 0);
  const newQuantity = previousQuantity + qty;
  item.currentStock = newQuantity;
  await item.save({ session });

  const tx = await createStockTransaction({
    businessId,
    createdBy,
    itemId: item._id,
    type: 'ADD',
    quantity: qty,
    note,
    previousQuantity,
    newQuantity,
    session,
  });

  return { item, transaction: tx };
}

async function decreaseStock({
  businessId,
  itemId,
  quantity,
  createdBy,
  note,
  allowNegativeStock = false,
  session,
}) {
  const qty = Number(quantity);
  assertValid(Number.isFinite(qty) && qty > 0, 'quantity must be greater than 0');

  const item = await Inventory.findOne({ _id: itemId, businessId, isDeleted: false }).session(session || null);
  assertValid(!!item, 'Inventory item not found', 404);

  const previousQuantity = Number(item.currentStock || 0);
  const newQuantity = previousQuantity - qty;
  if (!allowNegativeStock) {
    assertValid(newQuantity >= 0, 'Insufficient stock: negative stock not allowed');
  }

  item.currentStock = newQuantity;
  await item.save({ session });

  const tx = await createStockTransaction({
    businessId,
    createdBy,
    itemId: item._id,
    type: 'REMOVE',
    quantity: qty,
    note,
    previousQuantity,
    newQuantity,
    session,
  });

  return { item, transaction: tx };
}

module.exports = {
  increaseStock,
  decreaseStock,
  createStockTransaction,
};
