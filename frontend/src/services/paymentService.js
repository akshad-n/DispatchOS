import apiClient from './apiClient';

export const paymentService = {
  async recordPayment(data) {
    const res = await apiClient.post('/payments', data);
    return res.data;
  },

  async getPayments(params = {}) {
    const res = await apiClient.get('/payments', { params });
    return res.data;
  },

  async getPaymentById(id) {
    const res = await apiClient.get(`/payments/${id}`);
    return res.data;
  },
};
