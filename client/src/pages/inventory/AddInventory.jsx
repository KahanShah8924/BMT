import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PackagePlus } from 'lucide-react';
import {
  createInventory,
  getInventoryById,
  updateInventory,
} from '../../api/inventory.api';

const initialForm = {
  name: '',
  sku: '',
  category: '',
  quantity: 0,
  unit: 'pcs',
  costPrice: 0,
  sellingPrice: 0,
  lowStockThreshold: 0,
};

export default function AddInventory() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(isEdit);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    let mounted = true;
    (async () => {
      try {
        const res = await getInventoryById(id);
        if (!mounted) return;
        const data = res.data || {};
        setForm({
          name: data.name || '',
          sku: data.sku || '',
          category: data.category || '',
          quantity: Number(data.quantity || 0),
          unit: data.unit || 'pcs',
          costPrice: Number(data.costPrice || 0),
          sellingPrice: Number(data.sellingPrice || 0),
          lowStockThreshold: Number(data.lowStockThreshold || 0),
        });
      } catch (e) {
        if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load inventory item');
      } finally {
        if (mounted) setPageLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [id, isEdit]);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!String(form.name || '').trim()) {
      setError('Name is required');
      return;
    }

    const payload = {
      ...form,
      quantity: Number(form.quantity),
      costPrice: Number(form.costPrice),
      sellingPrice: Number(form.sellingPrice),
      lowStockThreshold: Number(form.lowStockThreshold),
    };

    const numberFields = ['quantity', 'costPrice', 'sellingPrice', 'lowStockThreshold'];
    for (const field of numberFields) {
      if (!Number.isFinite(payload[field]) || payload[field] < 0) {
        setError(`${field} must be a non-negative number`);
        return;
      }
    }

    setLoading(true);
    try {
      if (isEdit) {
        await updateInventory(id, payload);
      } else {
        await createInventory(payload);
      }
      navigate('/dashboard/inventory');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save item');
    } finally {
      setLoading(false);
    }
  };

  if (pageLoading) {
    return <div className="text-gray-500 text-sm">Loading item...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl">
            <PackagePlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">{isEdit ? 'Edit Inventory Item' : 'Add Inventory Item'}</h3>
            <p className="text-sm text-gray-500 mt-1">Maintain item data and stock thresholds for your active business.</p>
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">{error}</div>
      ) : null}

      <form onSubmit={onSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => onChange('name', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="Item name"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">SKU</label>
            <input
              value={form.sku}
              onChange={(e) => onChange('sku', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="SKU code"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
            <input
              value={form.category}
              onChange={(e) => onChange('category', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="Category"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Quantity</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.quantity}
              onChange={(e) => onChange('quantity', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Unit</label>
            <input
              value={form.unit}
              onChange={(e) => onChange('unit', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
              placeholder="pcs / kg / litre"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Cost Price</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.costPrice}
              onChange={(e) => onChange('costPrice', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Selling Price</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.sellingPrice}
              onChange={(e) => onChange('sellingPrice', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Low Stock Threshold</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.lowStockThreshold}
              onChange={(e) => onChange('lowStockThreshold', e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5"
            />
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold disabled:opacity-60"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Item' : 'Create Item'}
          </button>
        </div>
      </form>
    </div>
  );
}
