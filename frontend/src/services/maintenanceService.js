import apiClient from './apiClient';

export const maintenanceService = {
  async getMaintenanceRecords(params = {}) {
    const res = await apiClient.get('/maintenance', { params });
    return res.data;
  },

  async getUpcomingMaintenance(daysAhead = 30) {
    const res = await apiClient.get('/maintenance/upcoming', { params: { daysAhead } });
    return res.data;
  },

  async scheduleMaintenance(data) {
    const res = await apiClient.post('/maintenance', data);
    return res.data;
  },

  async updateMaintenance(id, data) {
    const res = await apiClient.put(`/maintenance/${id}`, data);
    return res.data;
  },

  async getVehicleMaintenanceHistory(vehicleId) {
    const res = await apiClient.get(`/maintenance/vehicles/${vehicleId}`);
    return res.data;
  },

  async deleteMaintenance(id) {
    const res = await apiClient.delete(`/maintenance/${id}`);
    return res.data;
  },
};
