import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function BankReceiptCreate() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [referenceType, setReferenceType] = useState('SalesInvoice');
  const [referenceId, setReferenceId] = useState('');
  const [refs, setRefs] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only load unpaid invoices for receipts
    if (referenceType === 'SalesInvoice') {
        const fetchRefs = async () => {
            try {
                // Because they have Invoice and potentially SalesInvoice, we'll try to fetch existing Invoices
                const [oldInv, newInv] = await Promise.all([
                    api.get('/invoices').catch(()=>({data:[]})),
                    api.get('/sales-invoices').catch(()=>({data:[]}))
                ]);
                let combined = [...(oldInv.data||[]), ...(newInv.data||[])];
                combined = combined.filter((i) => {
                  if (i.status === 'PAID' || i.status === 'Paid') return false;
                  const dueNew = Number(i.finalPayableAmount);
                  if (i.grandTotal != null && Number.isFinite(dueNew)) {
                    return dueNew > 0.005;
                  }
                  const rem = Number(i.remainingAmount);
                  if (Number.isFinite(rem)) return rem > 0.005;
                  const total = Number(i.totalAmount);
                  const paid = Number(i.paidAmount);
                  if (Number.isFinite(total)) {
                    const left = Number.isFinite(paid) ? total - paid : total;
                    return left > 0.005;
                  }
                  return true;
                });
                setRefs(combined);
            } catch(e) {}
        }
        fetchRefs();
    }
  }, [referenceType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/bank-transactions/receipt', { 
         amount: Number(amount), 
         referenceType, 
         referenceId: referenceId || undefined 
      });
      alert('Receipt Recorded Successfully!');
      navigate('/dashboard'); // or redirect to ledger/transactions
    } catch (err) {
      console.error(err);
      alert('Error creating receipt');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl shadow-xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
        <div className="relative z-10">
          <h3 className="text-3xl font-black mb-2">Bank Receipt</h3>
          <p className="text-blue-100 mb-8">Record money received into your bank account.</p>
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="bg-white/10 p-5 rounded-2xl backdrop-blur-md border border-white/20">
                <label className="block text-xs font-bold text-blue-200 uppercase tracking-widest mb-2">Amount Received (₹)</label>
                <input 
                    type="number" step="0.01" required
                    value={amount} onChange={e => setAmount(e.target.value)}
                    className="w-full bg-transparent text-4xl font-mono font-bold text-white placeholder-blue-300 focus:outline-none"
                    placeholder="0.00"
                />
            </div>

            <div>
              <label className="block text-sm font-bold text-blue-100 mb-2">Received Against</label>
              <select 
                value={referenceType}
                onChange={e => {setReferenceType(e.target.value); setReferenceId('');}}
                className="w-full rounded-xl border-0 bg-white/10 px-4 py-3 text-white backdrop-blur-md [&>option]:text-gray-900 focus:ring-2 focus:ring-white/50"
              >
                <option value="SalesInvoice">Sales Invoice</option>
                <option value="Direct">Direct Receipt (No Invoice)</option>
              </select>
            </div>

            {referenceType === 'SalesInvoice' && (
              <div>
                <label className="block text-sm font-bold text-blue-100 mb-2">Select Unpaid Invoice</label>
                <select 
                  value={referenceId}
                  required
                  onChange={e => setReferenceId(e.target.value)}
                  className="w-full rounded-xl border-0 bg-white/10 px-4 py-3 text-white backdrop-blur-md [&>option]:text-gray-900 focus:ring-2 focus:ring-white/50"
                >
                  <option value="">-- Choose Invoice --</option>
                  {refs.map((r) => {
                    const due =
                      r.finalPayableAmount != null && Number.isFinite(Number(r.finalPayableAmount))
                        ? Number(r.finalPayableAmount)
                        : r.remainingAmount != null && Number.isFinite(Number(r.remainingAmount))
                          ? Number(r.remainingAmount)
                          : Number(r.totalAmount || 0) - Number(r.paidAmount || 0);
                    return (
                    <option key={r._id} value={r._id}>
                        {r.customerDetails?.name || r.customerName || 'Unknown'} — due ₹{due.toFixed(2)} (total ₹{r.grandTotal || r.totalAmount})
                    </option>
                    );
                  })}
                </select>
              </div>
            )}

            <button disabled={loading} type="submit" className="w-full mt-4 py-4 bg-white text-blue-700 font-extrabold rounded-xl hover:bg-gray-50 shadow-lg transition-transform hover:-translate-y-1">
              {loading ? 'Recording...' : 'Confirm Receipt'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
