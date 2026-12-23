import apiClient from './apiClient';

export const driverService = {
  async getDrivers(params = {}) {
    const res = await apiClient.get('/drivers', { params });
    return res.data;
  },

  async getDriverById(id) {
    const res = await apiClient.get(`/drivers/${id}`);
    return res.data;
  },

  async getMyDriverProfile() {
    const res = await apiClient.get('/drivers/me');
    return res.data;
  },

  async registerDriver(data) {
    const res = await apiClient.post('/drivers', data);
    return res.data;
  },

  async updateDriver(id, data) {
    const res = await apiClient.put(`/drivers/${id}`, data);
    return res.data;
  },
};
