import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPurchaseOrder } from '../../api/purchaseOrder.api';
import { listInventory } from '../../api/inventory.api';

export default function PurchaseOrderCreate() {
  const navigate = useNavigate();
  const [supplierName, setSupplierName] = useState('');
  const [items, setItems] = useState([{ itemId: '', quantity: 1, price: 0 }]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState('');

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await listInventory();
        if (mounted) setInventory(Array.isArray(res.data) ? res.data : []);
      } catch (e) {
        if (mounted) setError(e.response?.data?.message || e.message || 'Failed to load inventory items');
      } finally {
        if (mounted) setPageLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleAddItem = () => setItems([...items, { itemId: '', quantity: 1, price: 0 }]);
  
  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    if (field === 'itemId') {
      const selected = inventory.find((inv) => inv._id === value);
      if (selected) newItems[index].price = Number(selected.costPrice || 0);
    }
    setItems(newItems);
  };

  const handleRemoveItem = (index) => setItems(items.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const invalid = items.some((item) => !item.itemId || Number(item.quantity) <= 0 || Number(item.price) < 0);
    if (!supplierName.trim()) {
      setError('Supplier name is required');
      return;
    }
    if (invalid) {
      setError('Please select valid items with quantity > 0 and price >= 0');
      return;
    }

    setLoading(true);
    try {
      await createPurchaseOrder({
        supplierName: supplierName.trim(),
        items: items.map((item) => ({
          itemId: item.itemId,
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      });
      navigate('/dashboard/purchase-orders');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error creating PO');
    } finally {
      setLoading(false);
    }
  };

  const total = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);

  if (pageLoading) {
    return <div className="text-sm text-gray-500">Loading inventory...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Create Purchase Order</h3>
        {error ? (
          <div className="mb-4 bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded-r-lg text-sm">{error}</div>
        ) : null}
        <form onSubmit={handleSubmit} className="space-y-6">
          
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Supplier Name</label>
            <input 
              required
              value={supplierName}
              onChange={e => setSupplierName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors bg-gray-50/50"
              placeholder="e.g. Acme Corp"
            />
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="block text-sm font-bold text-gray-700">Items</label>
              <button type="button" onClick={handleAddItem} className="text-sm text-indigo-600 font-bold hover:text-indigo-700">+ Add Item</button>
            </div>
            {items.map((item, i) => (
              <div key={i} className="flex gap-4 items-center bg-gray-50/50 p-4 rounded-xl border border-gray-100">
                <div className="flex-1">
                  <select
                    required
                    value={item.itemId}
                    onChange={e => handleItemChange(i, 'itemId', e.target.value)}
                    className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-white"
                  >
                    <option value="">Select Inventory Item</option>
                    {inventory.map((inv) => (
                      <option key={inv._id} value={inv._id}>
                        {inv.name} ({inv.sku || 'No SKU'}) - Stock: {Number(inv.quantity ?? inv.currentStock ?? 0)} {inv.unit || ''}
                      </option>
                    ))}
                  </select>
                  {!!item.itemId && (
                    <p className="text-xs text-gray-500 mt-1">
                      Current stock: {Number((inventory.find((inv) => inv._id === item.itemId)?.quantity) ?? (inventory.find((inv) => inv._id === item.itemId)?.currentStock) ?? 0)}
                    </p>
                  )}
                </div>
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
                {Number(item.quantity || 0) >= 100 ? (
                  <span className="text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded">Large qty</span>
                ) : null}
                {items.length > 1 && (
                  <button type="button" onClick={() => handleRemoveItem(i)} className="text-red-500 p-2 hover:bg-red-50 rounded-lg">x</button>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end items-center mt-8 pt-6 border-t border-gray-100">
            <div className="text-right">
              <p className="text-sm text-gray-500 font-bold uppercase tracking-wide">Total Amount</p>
              <p className="text-3xl font-black text-gray-900 font-mono">₹{total.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <button type="button" onClick={() => navigate(-1)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200">Cancel</button>
            <button disabled={loading} type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-500/20">{loading ? 'Saving...' : 'Create PO'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
