import api from './api';

export const adminService = {
  async getOverview() {
    const { data } = await api.get('/admin/overview');
    return data.data;
  },

  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data.data;
  },

  async updateUserStatus(id, accountStatus) {
    const { data } = await api.patch(`/admin/users/${id}/status`, { accountStatus });
    return data.data.user;
  },

  async getItems(params = {}) {
    const { data } = await api.get('/admin/items', { params });
    return data.data;
  },

  async moderateItem(id, payload) {
    const { data } = await api.patch(`/admin/items/${id}/moderate`, payload);
    return data.data.item;
  },

  async deleteItem(id) {
    const { data } = await api.delete(`/admin/items/${id}`);
    return data;
  },

  async getClaims(params = {}) {
    const { data } = await api.get('/admin/claims', { params });
    return data.data;
  },

  async getAuditLogs(params = {}) {
    const { data } = await api.get('/admin/audit-logs', { params });
    return data.data;
  },
};
