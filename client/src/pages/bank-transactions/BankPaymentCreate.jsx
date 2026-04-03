import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function BankPaymentCreate() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [referenceType, setReferenceType] = useState('PurchaseBill');
  const [referenceId, setReferenceId] = useState('');
  const [refs, setRefs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (referenceType === 'PurchaseBill') {
        api.get('/purchase-bills').then(res => {
            setRefs(res.data.filter(b => b.status !== 'Paid'));
        }).catch(err => console.error(err));
    } else if (referenceType === 'Expense') {
        api.get('/expenses').then(res => {
            setRefs(res.data.filter(e => e.paymentStatus !== 'Paid'));
        }).catch(err => console.error(err));
    } else {
        setRefs([]);
    }
  }, [referenceType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/bank-transactions/payment', { 
         amount: Number(amount), 
         referenceType, 
         referenceId: referenceId || undefined 
      });
      alert('Payment Recorded Successfully!');
      navigate('/dashboard'); 
    } catch (err) {
      console.error(err);
      alert('Error creating payment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-gradient-to-br from-red-600 to-rose-700 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 -mt-10 -ml-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <h3 className="text-3xl font-black mb-2">Bank Payment</h3>
          <p className="text-red-100 mb-8">Record money paid out of your bank account.</p>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/20">
                <label className="block text-xs font-bold text-red-200 uppercase tracking-widest mb-2">Amount Paid (₹)</label>
                <input 
                    type="number" step="0.01" required
                    value={amount} onChange={e => setAmount(e.target.value)}
                    className="w-full bg-transparent text-4xl font-mono font-bold text-white placeholder-red-300 focus:outline-none"
                    placeholder="0.00"
                />
            </div>

            <div>
              <label className="block text-sm font-bold text-red-100 mb-2">Payment Against</label>
              <select 
                value={referenceType}
                onChange={e => {setReferenceType(e.target.value); setReferenceId('');}}
                className="w-full rounded-xl border-0 bg-white/10 px-4 py-3 text-white backdrop-blur-md [&>option]:text-gray-900 focus:ring-2 focus:ring-white/50"
              >
                <option value="PurchaseBill">Purchase Bill</option>
                <option value="Expense">Expense</option>
                <option value="Direct">Direct Payment</option>
              </select>
            </div>

            {(referenceType === 'PurchaseBill' || referenceType === 'Expense') && (
              <div>
                <label className="block text-sm font-bold text-red-100 mb-2">Select Unpaid Record</label>
                <select 
                  value={referenceId}
                  required
                  onChange={e => setReferenceId(e.target.value)}
                  className="w-full rounded-xl border-0 bg-white/10 px-4 py-3 text-white backdrop-blur-md [&>option]:text-gray-900 focus:ring-2 focus:ring-white/50"
                >
                  <option value="">-- Choose {referenceType} --</option>
                  {refs.map(r => {
                      const label = referenceType === 'PurchaseBill' 
                          ? `${r.supplierName} - ₹${r.totalAmount}`
                          : `${r.category} - ₹${r.amount}`;
                      return <option key={r._id} value={r._id}>{label}</option>;
                  })}
                </select>
              </div>
            )}

            <button disabled={loading} type="submit" className="w-full mt-4 py-4 bg-white text-red-700 font-extrabold rounded-xl hover:bg-gray-50 shadow-lg transition-transform hover:-translate-y-1">
              {loading ? 'Recording...' : 'Confirm Payment'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
