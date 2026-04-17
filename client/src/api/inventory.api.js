import api from './axios';

export function listInventory(params = {}) {
  return api.get('/inventory', { params });
}

export function getInventoryById(id) {
  return api.get(`/inventory/${id}`);
}

export function createInventory(payload) {
  return api.post('/inventory', payload);
}

export function updateInventory(id, payload) {
  return api.put(`/inventory/${id}`, payload);
}

export function deleteInventory(id) {
  return api.delete(`/inventory/${id}`);
}

export function createStockTransaction(payload) {
  return api.post('/inventory/stock', payload);
}

export function getStockHistory(params = {}) {
  return api.get('/inventory/stock/history', { params });
}
