import api from './api';

export const claimService = {
  async createClaim(formData) {
    const { data } = await api.post('/claims', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data.claim;
  },

  async getMyClaims(scope = 'all') {
    const { data } = await api.get('/claims/my', { params: { scope } });
    return data.data;
  },

  async getClaimsForItem(itemId) {
    const { data } = await api.get(`/claims/item/${itemId}`);
    return data.data.claims;
  },

  async getClaimById(id) {
    const { data } = await api.get(`/claims/${id}`);
    return data.data.claim;
  },

  async reviewClaim(id, payload) {
    const { data } = await api.patch(`/claims/${id}/review`, payload);
    return data.data.claim;
  },

  async addMessage(id, text) {
    const { data } = await api.post(`/claims/${id}/messages`, { text });
    return data.data.claim;
  },

  async confirmHandover(id) {
    const { data } = await api.post(`/claims/${id}/handover`);
    return data;
  },
};
