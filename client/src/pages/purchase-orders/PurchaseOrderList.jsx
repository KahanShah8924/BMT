import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function PurchaseOrderList() {
  const navigate = useNavigate();
  const [pos, setPos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/purchase-orders')
       .then(res => setPos(res.data))
       .catch(err => console.error(err))
       .finally(() => setLoading(false));
  }, []);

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
        <table className="min-w-full text-sm">
          <thead className="bg-indigo-50/50 border-b border-gray-100 text-left text-gray-500">
            <tr>
              <th className="py-4 px-6 font-semibold">Supplier</th>
              <th className="py-4 px-6 font-semibold">Items</th>
              <th className="py-4 px-6 font-semibold">Date</th>
              <th className="py-4 px-6 font-semibold text-right">Total</th>
              <th className="py-4 px-6 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">Loading...</td></tr>
            ) : pos.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">No Purchase Orders found.</td></tr>
            ) : (
              pos.map(po => (
                <tr key={po._id} className="hover:bg-indigo-50/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-800">{po.supplierName}</td>
                  <td className="py-4 px-6 text-gray-600">{po.items?.length || 0} items</td>
                  <td className="py-4 px-6 text-gray-600">{new Date(po.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right font-bold text-gray-900 font-mono">₹{po.totalAmount?.toFixed(2)}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${po.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-800'}`}>
                      {po.status}
                    </span>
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
