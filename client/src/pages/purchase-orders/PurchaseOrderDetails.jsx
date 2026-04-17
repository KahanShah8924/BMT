import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  cancelPurchaseOrder,
  completePurchaseOrder,
  getPurchaseOrderById,
} from '../../api/purchaseOrder.api';

export default function PurchaseOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [po, setPo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPurchaseOrderById(id);
      setPo(res.data);
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to load purchase order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleComplete = async () => {
    setSaving(true);
    setError('');
    try {
      await completePurchaseOrder(id);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to complete purchase order');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    setSaving(true);
    setError('');
    try {
      await cancelPurchaseOrder(id);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.message || 'Failed to cancel purchase order');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-sm text-gray-500">Loading purchase order...</div>;
  if (!po) return <div className="text-sm text-gray-500">Purchase order not found.</div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Purchase Order</h3>
            <p className="text-sm text-gray-500 mt-1">Supplier: {po.supplierName || '-'}</p>
            <p className="text-sm text-gray-500">Created: {new Date(po.createdAt).toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">Status</p>
            <span className={`inline-block mt-1 px-2.5 py-1 rounded-full text-xs font-bold ${
              po.status === 'COMPLETED'
                ? 'bg-green-100 text-green-700'
                : po.status === 'CANCELLED'
                  ? 'bg-red-100 text-red-700'
                  : 'bg-yellow-100 text-yellow-800'
            }`}>
              {po.status}
            </span>
          </div>
        </div>
      </div>

      {error ? (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">{error}</div>
      ) : null}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100 text-left text-gray-500">
            <tr>
              <th className="py-4 px-6 font-semibold">Item</th>
              <th className="py-4 px-6 font-semibold text-right">Qty</th>
              <th className="py-4 px-6 font-semibold text-right">Price</th>
              <th className="py-4 px-6 font-semibold text-right">Line Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {(po.items || []).map((line, idx) => (
              <tr key={`${line.itemId?._id || idx}-${idx}`}>
                <td className="py-4 px-6">
                  <p className="font-semibold text-gray-900">{line.itemId?.name || 'Unknown item'}</p>
                  <p className="text-xs text-gray-500">Stock: {Number(line.itemId?.currentStock ?? line.itemId?.quantity ?? 0)} {line.itemId?.unit || ''}</p>
                </td>
                <td className="py-4 px-6 text-right text-gray-700">{Number(line.quantity || 0)}</td>
                <td className="py-4 px-6 text-right text-gray-700 font-mono">₹{Number(line.price || 0).toFixed(2)}</td>
                <td className="py-4 px-6 text-right text-gray-900 font-bold font-mono">₹{Number(line.total || 0).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row justify-between gap-3 items-center">
          <div className="text-right sm:text-left">
            <p className="text-sm text-gray-500">Total Amount</p>
            <p className="text-2xl font-bold text-gray-900 font-mono">₹{Number(po.totalAmount || 0).toFixed(2)}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => navigate('/dashboard/purchase-orders')}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium"
            >
              Back
            </button>
            {po.status === 'PENDING' ? (
              <>
                <button
                  disabled={saving}
                  onClick={handleCancel}
                  className="px-5 py-2.5 rounded-xl bg-red-100 hover:bg-red-200 text-red-700 font-semibold disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  disabled={saving}
                  onClick={handleComplete}
                  className="px-5 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold disabled:opacity-60"
                >
                  Mark Completed
                </button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
