import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Boxes, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { deleteInventory, listInventory } from '../../api/inventory.api';

function money(value) {
  return (Number(value) || 0).toFixed(2);
}

export default function InventoryList() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listInventory({
        search: search || undefined,
        lowStockOnly: lowStockOnly || undefined,
      });
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDelete = async (id) => {
    const yes = window.confirm('Delete this item? This is a soft delete and can impact history views.');
    if (!yes) return;

    try {
      await deleteInventory(id);
      await fetchItems();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to delete item');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Inventory</h3>
            <p className="text-sm text-gray-500 mt-1">Track stock, prices, and low-stock alerts per business.</p>
          </div>
        </div>
        <button
          onClick={() => navigate('/dashboard/inventory/new')}
          className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          Add Item
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1 block">Search</label>
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-3" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or SKU"
                className="w-full rounded-xl border border-gray-200 pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            Show low stock only
          </label>
        </div>
        <div className="mt-4 flex gap-2">
          <button
            onClick={fetchItems}
            className="px-5 py-2 rounded-xl bg-gray-900 hover:bg-black text-white text-sm font-medium"
          >
            Apply
          </button>
          <button
            onClick={() => {
              setSearch('');
              setLowStockOnly(false);
              setTimeout(fetchItems, 0);
            }}
            className="px-5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium"
          >
            Reset
          </button>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">{error}</div>
      ) : null}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50/50 border-b border-gray-100 text-left text-gray-500">
              <tr>
                <th className="py-4 px-6 font-semibold">Name</th>
                <th className="py-4 px-6 font-semibold">Quantity</th>
                <th className="py-4 px-6 font-semibold">Unit</th>
                <th className="py-4 px-6 font-semibold text-right">Cost Price</th>
                <th className="py-4 px-6 font-semibold text-right">Selling Price</th>
                <th className="py-4 px-6 font-semibold">Status</th>
                <th className="py-4 px-6 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">Loading inventory...</td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">No inventory items found.</td>
                </tr>
              ) : (
                items.map((item) => {
                  const isLow = Number(item.quantity || 0) <= Number(item.lowStockThreshold || 0);
                  return (
                    <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        <p className="text-xs text-gray-500">{item.sku || 'No SKU'}{item.category ? ` • ${item.category}` : ''}</p>
                      </td>
                      <td className="py-4 px-6 font-semibold text-gray-800">{Number(item.quantity || 0)}</td>
                      <td className="py-4 px-6 text-gray-600">{item.unit || '-'}</td>
                      <td className="py-4 px-6 text-right font-mono text-gray-900">₹{money(item.costPrice)}</td>
                      <td className="py-4 px-6 text-right font-mono text-gray-900">₹{money(item.sellingPrice)}</td>
                      <td className="py-4 px-6">
                        {isLow ? (
                          <span className="px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-bold">LOW STOCK</span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">IN STOCK</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => navigate(`/dashboard/inventory/${item._id}`)}
                            className="p-2 rounded-lg text-blue-700 hover:bg-blue-50"
                            title="View"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id)}
                            className="p-2 rounded-lg text-red-700 hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
