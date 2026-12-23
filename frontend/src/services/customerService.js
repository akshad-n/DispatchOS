import apiClient from './apiClient';

export const customerService = {
  async getCustomers(params = {}) {
    const res = await apiClient.get('/customers', { params });
    return res.data;
  },

  async getCustomerById(id) {
    const res = await apiClient.get(`/customers/${id}`);
    return res.data;
  },

  async getMyCustomerProfile() {
    const res = await apiClient.get('/customers/me');
    return res.data;
  },

  async createCustomer(data) {
    const res = await apiClient.post('/customers', data);
    return res.data;
  },

  async updateCustomer(id, data) {
    const res = await apiClient.put(`/customers/${id}`, data);
    return res.data;
  },
};
