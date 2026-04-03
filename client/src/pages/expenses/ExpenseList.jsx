import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function ExpenseList() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/expenses')
       .then(res => setExpenses(res.data))
       .catch(err => console.error(err))
       .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div>
          <h3 className="text-2xl font-bold text-gray-900">Expenses tracking</h3>
          <p className="text-sm text-gray-500 mt-1">Manage office expenses, salaries, utilities, etc.</p>
        </div>
        <button
          onClick={() => navigate('/dashboard/expenses/new')}
          className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold shadow-lg shadow-orange-500/30 transition-all hover:-translate-y-0.5 flex items-center gap-2"
        >
          <span className="text-xl">+</span> Add Expense
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-orange-50/50 border-b border-gray-100 text-left text-gray-500">
            <tr>
              <th className="py-4 px-6 font-semibold">Category</th>
              <th className="py-4 px-6 font-semibold">Description</th>
              <th className="py-4 px-6 font-semibold">Date</th>
              <th className="py-4 px-6 font-semibold text-right">Amount</th>
              <th className="py-4 px-6 font-semibold text-center">Payment Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">Loading...</td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-gray-500">No Expenses found.</td></tr>
            ) : (
                expenses.map(exp => (
                <tr key={exp._id} className="hover:bg-orange-50/30 transition-colors">
                  <td className="py-4 px-6 font-bold text-gray-800">{exp.category}</td>
                  <td className="py-4 px-6 text-gray-600">{exp.description || '-'}</td>
                  <td className="py-4 px-6 text-gray-600">{new Date(exp.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 px-6 text-right font-bold text-gray-900 font-mono">₹{exp.amount?.toFixed(2)}</td>
                  <td className="py-4 px-6 text-center">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${exp.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {exp.paymentStatus}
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
