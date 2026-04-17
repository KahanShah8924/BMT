import api from './axios';

export function listPurchaseOrders() {
  return api.get('/purchase-orders');
}

export function getPurchaseOrderById(id) {
  return api.get(`/purchase-orders/${id}`);
}

export function createPurchaseOrder(payload) {
  return api.post('/purchase-orders', payload);
}

export function completePurchaseOrder(id) {
  return api.patch(`/purchase-orders/${id}/complete`);
}

export function cancelPurchaseOrder(id) {
  return api.patch(`/purchase-orders/${id}/cancel`);
}
