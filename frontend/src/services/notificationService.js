import api from './api';

export const notificationService = {
  async getNotifications(params = {}) {
    const { data } = await api.get('/notifications', { params });
    return data.data;
  },

  async markAsRead(id) {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data.data;
  },

  async markAllAsRead() {
    const { data } = await api.patch('/notifications/read-all');
    return data.data;
  },
};
