import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getInventoryById, createStockTransaction } from '../../api/inventory.api';

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export default function InventoryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    type: 'ADD',
    quantity: '',
    note: '',
    linkLedger: false,
    ledgerAmount: '',
    createExpense: false,
  });

  const loadItem = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getInventoryById(id);
      setItem(res.data);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load item');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItem();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const status = useMemo(() => {
    if (!item) return null;
    return toNumber(item.quantity) <= toNumber(item.lowStockThreshold) ? 'LOW' : 'OK';
  }, [item]);

  const submitStock = async (e) => {
    e.preventDefault();
    setError('');
    const qty = toNumber(form.quantity);
    if (qty <= 0) {
      setError('Quantity must be greater than 0');
      return;
    }

    const payload = {
      itemId: id,
      type: form.type,
      quantity: qty,
      note: form.note,
      linkLedger: form.linkLedger,
      ledgerAmount: form.ledgerAmount ? toNumber(form.ledgerAmount) : undefined,
      expensePayload: form.type === 'ADD' && form.createExpense ? { category: 'Inventory', amount: form.ledgerAmount ? toNumber(form.ledgerAmount) : undefined } : undefined,
    };

    setSaving(true);
    try {
      await createStockTransaction(payload);
      setForm((prev) => ({ ...prev, quantity: '', note: '', ledgerAmount: '' }));
      await loadItem();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to update stock');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-gray-500">Loading item...</div>;
  if (!item) return <div className="text-gray-500">Item not found.</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{item.name}</h3>
            <p className="text-sm text-gray-500 mt-1">{item.sku || 'No SKU'} {item.category ? `• ${item.category}` : ''}</p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{toNumber(item.quantity)}</p>
            <p className="text-sm text-gray-500">{item.unit}</p>
            <span className={`inline-block mt-2 px-2.5 py-1 rounded-full text-xs font-bold ${status === 'LOW' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
              {status === 'LOW' ? 'LOW STOCK' : 'IN STOCK'}
            </span>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="text-gray-500">Cost Price</p>
            <p className="font-semibold text-gray-900">₹{toNumber(item.costPrice).toFixed(2)}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="text-gray-500">Selling Price</p>
            <p className="font-semibold text-gray-900">₹{toNumber(item.sellingPrice).toFixed(2)}</p>
          </div>
          <div className="bg-gray-50 rounded-xl p-3 border border-gray-100">
            <p className="text-gray-500">Low Stock Threshold</p>
            <p className="font-semibold text-gray-900">{toNumber(item.lowStockThreshold)}</p>
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">{error}</div>
      ) : null}

      <form onSubmit={submitStock} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
        <h4 className="text-lg font-bold text-gray-900">Stock Actions</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Action Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm((prev) => ({ ...prev, type: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 bg-white"
            >
              <option value="ADD">Add Stock</option>
              <option value="REMOVE">Remove Stock</option>
              <option value="ADJUST">Adjust Stock</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Quantity</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.quantity}
              onChange={(e) => setForm((prev) => ({ ...prev, quantity: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
            />
          </div>
          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Note</label>
            <textarea
              rows="3"
              value={form.note}
              onChange={(e) => setForm((prev) => ({ ...prev, note: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="Add context for this stock movement..."
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.linkLedger}
              onChange={(e) => setForm((prev) => ({ ...prev, linkLedger: e.target.checked }))}
              className="rounded border-gray-300"
            />
            Create linked ledger entry
          </label>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={form.createExpense}
              onChange={(e) => setForm((prev) => ({ ...prev, createExpense: e.target.checked }))}
              className="rounded border-gray-300"
              disabled={form.type !== 'ADD'}
            />
            Link expense (only for ADD)
          </label>
          <div className="md:col-span-2">
            <label className="text-sm font-semibold text-gray-700 mb-1 block">Ledger/Expense Amount (optional)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.ledgerAmount}
              onChange={(e) => setForm((prev) => ({ ...prev, ledgerAmount: e.target.value }))}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="Auto-calculated if not provided"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => navigate('/dashboard/inventory')}
            className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => navigate(`/dashboard/inventory/${id}/edit`)}
            className="px-5 py-2.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 text-indigo-700 font-semibold"
          >
            Edit Item
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Apply Stock Action'}
          </button>
        </div>
      </form>
    </div>
  );
}
