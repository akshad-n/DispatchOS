import apiClient from './apiClient';

export const vehicleService = {
  async getVehicles(params = {}) {
    const res = await apiClient.get('/vehicles', { params });
    return res.data;
  },

  async getVehicleById(id) {
    const res = await apiClient.get(`/vehicles/${id}`);
    return res.data;
  },

  async createVehicle(data) {
    const res = await apiClient.post('/vehicles', data);
    return res.data;
  },

  async updateVehicle(id, data) {
    const res = await apiClient.put(`/vehicles/${id}`, data);
    return res.data;
  },

  async deactivateVehicle(id) {
    const res = await apiClient.patch(`/vehicles/${id}/deactivate`);
    return res.data;
  },

  async deleteVehicle(id) {
    const res = await apiClient.delete(`/vehicles/${id}`);
    return res.data;
  },
};
