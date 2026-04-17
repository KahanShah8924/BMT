import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  cancelPurchaseOrder,
  completePurchaseOrder,
  listPurchaseOrders,
} from '../../api/purchaseOrder.api';

export default function PurchaseOrderList() {
  const navigate = useNavigate();
  const [pos, setPos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchPOs = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listPurchaseOrders();
      setPos(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPOs();
  }, []);

  const markCompleted = async (id) => {
    try {
      await completePurchaseOrder(id);
      await fetchPOs();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to complete purchase order');
    }
  };

  const markCancelled = async (id) => {
    try {
      await cancelPurchaseOrder(id);
      await fetchPOs();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to cancel purchase order');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Purchase Orders</h3>
          <p className="text-sm text-gray-500 mt-1">Manage your pending to completed purchase orders.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/purchase-orders/new')}
          className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/30 transition-all hover:-translate-y-0.5 flex items-center gap-2"
        >
          <span className="text-xl">+</span> Create PO
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {error ? (
          <div className="m-4 bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded-r-lg text-sm">{error}</div>
        ) : null}
        <table className="min-w-full text-sm">
          <thead className="bg-indigo-50/50 border-b border-gray-100 text-left text-gray-500">
            <tr>
              <th className="py-4 px-6 font-semibold">Supplier</th>
              <th className="py-4 px-6 font-semibold">Items</th>
              <th className="py-4 px-6 font-semibold">Date</th>
              <th className="py-4 px-6 font-semibold text-right">Total</th>
              <th className="py-4 px-6 font-semibold text-center">Status</th>
              <th className="py-4 px-6 font-semibold text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-gray-500">Loading...</td></tr>
            ) : pos.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-gray-500">No Purchase Orders found.</td></tr>
            ) : (
              pos.map(po => (
                <tr key={po._id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-800">{po.supplierName}</td>
                  <td className="py-4 px-6 text-gray-600">{po.items?.length || 0} items</td>
                  <td className="py-4 px-6 text-gray-600">{new Date(po.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right font-bold text-gray-900 font-mono">₹{po.totalAmount?.toFixed(2)}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      po.status === 'COMPLETED'
                        ? 'bg-green-100 text-green-700'
                        : po.status === 'CANCELLED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {po.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => navigate(`/dashboard/purchase-orders/${po._id}`)}
                        className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold"
                      >
                        View
                      </button>
                      {po.status === 'PENDING' ? (
                        <>
                          <button
                            onClick={() => markCompleted(po._id)}
                            className="px-3 py-1.5 rounded-lg bg-green-100 hover:bg-green-200 text-green-700 text-xs font-semibold"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => markCancelled(po._id)}
                            className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
