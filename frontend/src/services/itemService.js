import api from './api';

export const itemService = {
  async getPublicStats() {
    const { data } = await api.get('/items/public/stats');
    return data.data;
  },

  async getItems(params = {}) {
    const { data } = await api.get('/items', { params });
    return data.data;
  },

  async getItemById(id) {
    const { data } = await api.get(`/items/${id}`);
    return data.data;
  },

  async getMyItems(tab = 'all') {
    const { data } = await api.get('/items/my', { params: { tab } });
    return data.data.items;
  },

  async getDashboardSummary() {
    const { data } = await api.get('/items/dashboard/summary');
    return data.data;
  },

  async createItem(formData) {
    const { data } = await api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.item;
  },

  async updateItem(id, formData) {
    const { data } = await api.patch(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.item;
  },

  async markRecovered(id) {
    const { data } = await api.patch(`/items/${id}/recover`);
    return data.data.item;
  },

  async deleteItem(id) {
    const { data } = await api.delete(`/items/${id}`);
    return data;
  },
};
