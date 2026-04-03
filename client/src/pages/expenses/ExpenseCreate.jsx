import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function ExpenseCreate() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('Office Supplies');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/expenses', { category, description, amount: Number(amount) });
      navigate('/dashboard/expenses');
    } catch (err) {
      console.error(err);
      alert('Error creating expense');
    } finally {
      setLoading(false);
    }
  };

  const categories = [
      "Office Supplies", "Rent", "Utilities", "Salaries", "Marketing", "Travel", "Maintenance", "Meals", "Other"
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center text-2xl">📉</div>
            <div>
                <h3 className="text-2xl font-bold text-gray-900">Record Expense</h3>
                <p className="text-gray-500 text-sm">Add a new business expense to your records.</p>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-2">Amount (₹)</label>
              <input 
                type="number" step="0.01" required
                value={amount} onChange={e => setAmount(e.target.value)}
                className="w-full text-2xl font-mono px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors bg-gray-50/50"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Category</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors bg-gray-50/50"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
             <label className="block text-sm font-bold text-gray-700 mb-2">Notes / Description</label>
             <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows="3"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-colors bg-gray-50/50"
                placeholder="e.g. Monthly internet bill..."
             ></textarea>
          </div>

          <div className="flex gap-4 pt-4 border-t border-gray-100">
             <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Cancel</button>
             <button disabled={loading} type="submit" className="flex-1 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 shadow-md shadow-orange-500/20">{loading ? 'Saving...' : 'Add Expense'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
