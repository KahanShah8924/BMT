import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function PurchaseBillList() {
  const navigate = useNavigate();
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/purchase-bills')
       .then(res => setBills(res.data))
       .catch(err => console.error(err))
       .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Purchase Bills</h3>
          <p className="text-sm text-gray-500 mt-1">Track actual bills received from your suppliers.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/purchase-bills/new')}
          className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold shadow-lg shadow-teal-500/30 transition-all hover:-translate-y-0.5 flex items-center gap-2"
        >
          <span className="text-xl">+</span> Add Bill
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-teal-50/50 border-b border-gray-100 text-left text-gray-500">
            <tr>
              <th className="py-4 px-6 font-semibold">Supplier</th>
              <th className="py-4 px-6 font-semibold">Linked PO</th>
              <th className="py-4 px-6 font-semibold">Date</th>
              <th className="py-4 px-6 font-semibold text-right">Total</th>
              <th className="py-4 px-6 font-semibold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">Loading...</td></tr>
            ) : bills.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">No Purchase Bills found.</td></tr>
            ) : (
              bills.map(bill => (
                <tr key={bill._id} className="hover:bg-teal-50/30 transition-colors">
                  <td className="py-4 px-6 font-medium text-gray-800">{bill.supplierName}</td>
                  <td className="py-4 px-6 text-gray-600 text-xs font-mono">{bill.linkedPO?._id ? bill.linkedPO._id.slice(-6) : '-'}</td>
                  <td className="py-4 px-6 text-gray-600">{new Date(bill.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right font-bold text-gray-900 font-mono">₹{bill.totalAmount?.toFixed(2)}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${bill.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {bill.status}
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
