import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../api/axios';
import { listInventory } from '../../api/inventory.api';

export default function PurchaseBillCreate() {
  const navigate = useNavigate();
  const [supplierName, setSupplierName] = useState('');
  const [linkedPO, setLinkedPO] = useState('');
  const [pos, setPos] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [items, setItems] = useState([{ itemId: '', name: '', quantity: 1, price: 0 }]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.get('/purchase-orders'),
      listInventory()
    ]).then(([posRes, invRes]) => {
      if (mounted) {
        setPos(posRes.data.filter(po => po.status !== 'Completed'));
        setInventory(Array.isArray(invRes.data) ? invRes.data : []);
      }
    }).finally(() => {
      if (mounted) setPageLoading(false);
    });
    return () => mounted = false;
  }, []);

  const handlePOSelect = (poId) => {
    setLinkedPO(poId);
    const po = pos.find(p => p._id === poId);
    if (po) {
      setSupplierName(po.supplierName);
      setItems(po.items.map(item => ({ 
        itemId: item.itemId?._id || item.itemId || '', 
        name: item.itemId?.name || item.name || '', 
        quantity: item.quantity, 
        price: item.price 
      })));
    } else {
      setSupplierName('');
      setItems([{ itemId: '', name: '', quantity: 1, price: 0 }]);
    }
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === 'itemId') {
      const selected = inventory.find((inv) => inv._id === value);
      if (selected) {
        newItems[index].price = Number(selected.costPrice || 0);
        newItems[index].name = selected.name;
      }
    }
    setItems(newItems);
  };
  const handleAddItem = () => setItems([...items, { itemId: '', name: '', quantity: 1, price: 0 }]);
  const handleRemoveItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payloadItems = items.map(i => ({
        itemId: i.itemId || undefined,
        name: i.name,
        quantity: i.quantity,
        price: i.price,
      }));
      await api.post('/purchase-bills', { supplierName, linkedPO: linkedPO || undefined, items: payloadItems });
      navigate('/dashboard/purchase-bills');
    } catch (err) {
      console.error(err);
      alert('Error creating bill');
    } finally {
      setLoading(false);
    }
  };

  const total = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  if (pageLoading) return <div className="text-sm text-gray-500">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Record Purchase Bill</h3>
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Link from PO (Optional)</label>
              <select 
                value={linkedPO}
                onChange={e => handlePOSelect(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors bg-gray-50/50"
              >
                <option value="">No PO linked</option>
                {pos.map(po => (
                  <option key={po._id} value={po._id}>{po.supplierName} - ₹{po.totalAmount} ({new Date(po.createdAt).toLocaleDateString()})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Supplier Name</label>
              <input 
                required
                value={supplierName}
                onChange={e => setSupplierName(e.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors bg-gray-50/50"
                placeholder="e.g. Acme Corp"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-bold text-gray-700">Items Billed</label>
              <button type="button" onClick={handleAddItem} className="text-sm text-teal-600 font-bold hover:text-teal-700">+ Add Item</button>
            </div>
            {items.map((item, i) => (
              <div key={i} className="flex gap-4 items-center bg-gray-50/50 p-4 rounded-xl border border-gray-100 flex-wrap">
                <div className="flex-1 min-w-[200px]">
                  <select
                    value={item.itemId}
                    onChange={e => handleItemChange(i, 'itemId', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-white"
                  >
                    <option value="">Select Inventory Item (Optional)</option>
                    {inventory.map((inv) => (
                      <option key={inv._id} value={inv._id}>
                        {inv.name} ({inv.sku || 'No SKU'}) - Stock: {Number(inv.quantity ?? 0)} {inv.unit || ''}
                      </option>
                    ))}
                  </select>
                  {!!item.itemId && (
                    <p className="text-xs text-gray-500 mt-1">
                      Current stock: {Number((inventory.find((inv) => inv._id === item.itemId)?.quantity) ?? 0)}
                    </p>
                  )}
                </div>
                {!item.itemId && (
                  <input 
                    required placeholder="Item Name"
                    value={item.name}
                    onChange={e => handleItemChange(i, 'name', e.target.value)}
                    className="w-48 rounded-lg border border-gray-200 px-3 py-2 bg-white"
                  />
                )}
                <input 
                  type="number" min="1" required placeholder="Qty"
                  value={item.quantity}
                  onChange={e => handleItemChange(i, 'quantity', Number(e.target.value))}
                  className="w-24 rounded-lg border border-gray-200 px-3 py-2 bg-white"
                />
                <input 
                  type="number" min="0" step="0.01" required placeholder="Price"
                  value={item.price}
                  onChange={e => handleItemChange(i, 'price', Number(e.target.value))}
                  className="w-32 rounded-lg border border-gray-200 px-3 py-2 bg-white"
                />
                <div className="w-24 text-right font-bold text-gray-700 font-mono">₹{(item.quantity * item.price).toFixed(2)}</div>
                {items.length > 1 && (
                  <button type="button" onClick={() => handleRemoveItem(i)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg">✕</button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end items-center mt-8 pt-6 border-t border-gray-100">
            <div className="text-right">
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wide">Bill Total</p>
              <p className="text-3xl font-black text-gray-900 font-mono">₹{total.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Cancel</button>
            <button disabled={loading} type="submit" className="flex-1 py-3 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-700 shadow-md shadow-teal-500/20">{loading ? 'Saving...' : 'Save Bill'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
