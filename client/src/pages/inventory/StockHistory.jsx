import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getStockHistory } from '../../api/inventory.api';

export default function StockHistory() {
  const [params] = useSearchParams();
  const itemId = params.get('itemId');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getStockHistory(itemId ? { itemId } : {});
        if (mounted) setHistory(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load stock history');
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [itemId]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-2xl font-bold text-gray-900">Stock History</h3>
        <p className="text-sm text-gray-500 mt-1">Audit trail for all inventory movements.</p>
      </div>

      {error ? (
        <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg shadow-sm">{error}</div>
      ) : null}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50/50 border-b border-gray-100 text-left text-gray-500">
              <tr>
                <th className="py-4 px-6 font-semibold">Date</th>
                <th className="py-4 px-6 font-semibold">Item</th>
                <th className="py-4 px-6 font-semibold">Type</th>
                <th className="py-4 px-6 font-semibold">Qty</th>
                <th className="py-4 px-6 font-semibold">Previous</th>
                <th className="py-4 px-6 font-semibold">New</th>
                <th className="py-4 px-6 font-semibold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">Loading stock history...</td>
                </tr>
              ) : history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-gray-500">No stock transactions found.</td>
                </tr>
              ) : (
                history.map((tx) => (
                  <tr key={tx._id} className="hover:bg-gray-50">
                    <td className="py-4 px-6 text-gray-600">{new Date(tx.createdAt).toLocaleString()}</td>
                    <td className="py-4 px-6">
                      <p className="font-semibold text-gray-900">{tx.itemId?.name || 'Unknown Item'}</p>
                      <p className="text-xs text-gray-500">{tx.itemId?.sku || '-'}</p>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        tx.type === 'ADD' ? 'bg-green-100 text-green-700' : tx.type === 'REMOVE' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tx.type}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-semibold text-gray-800">{Number(tx.quantity || 0)}</td>
                    <td className="py-4 px-6 text-gray-600">{Number(tx.previousQuantity || 0)}</td>
                    <td className="py-4 px-6 text-gray-900 font-semibold">{Number(tx.newQuantity || 0)}</td>
                    <td className="py-4 px-6 text-gray-600">{tx.note || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
