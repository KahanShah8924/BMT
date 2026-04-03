import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { Receipt } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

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
      <Card
        className="surface-pad"
        title="Record Expense"
        actions={(
          <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center ring-1 ring-indigo-100">
            <Receipt className="h-5 w-5" aria-hidden="true" />
          </div>
        )}
      >
        <p className="muted text-sm mt-1">Add a new business expense to your records.</p>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <Input
                label="Amount (₹)"
                type="number" step="0.01" required
                value={amount} onChange={e => setAmount(e.target.value)}
                className="text-2xl font-mono"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700">Category</label>
              <select 
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="select"
              >
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div>
             <label className="block text-sm font-semibold text-zinc-700">Notes / Description</label>
             <textarea 
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows="3"
                className="input"
                placeholder="e.g. Monthly internet bill..."
             ></textarea>
          </div>

          <div className="flex gap-4 pt-4 border-t border-zinc-200/60">
             <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="flex-1 py-3">
               Cancel
             </Button>
             <Button disabled={loading} type="submit" variant="primary" className="flex-1 py-3">
               {loading ? 'Saving...' : 'Add Expense'}
             </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
