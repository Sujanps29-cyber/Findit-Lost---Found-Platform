import api, { setAccessToken } from './api';

let inFlightRefresh = null;

export const authService = {
  async register(payload) {
    const { data } = await api.post('/auth/register', payload);
    if (data?.data?.accessToken) setAccessToken(data.data.accessToken);
    return data.data;
  },

  async login(payload) {
    const { data } = await api.post('/auth/login', payload);
    if (data?.data?.accessToken) setAccessToken(data.data.accessToken);
    return data.data;
  },

  async refresh() {
    if (!inFlightRefresh) {
      inFlightRefresh = api
        .post('/auth/refresh')
        .then(({ data }) => {
          if (data?.data?.accessToken) setAccessToken(data.data.accessToken);
          return data.data;
        })
        .finally(() => {
          inFlightRefresh = null;
        });
    }
    return inFlightRefresh;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setAccessToken(null);
    }
  },

  async getMe() {
    const { data } = await api.get('/auth/me');
    return data.data.user;
  },

  async updateProfile(payload) {
    const { data } = await api.patch('/auth/profile', payload);
    return data.data.user;
  },

  async forgotPassword(email) {
    const { data } = await api.post('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(payload) {
    const { data } = await api.post('/auth/reset-password', payload);
    return data;
  },
};
