import apiClient from './apiClient';

export const assignmentService = {
  async assignShipment(shipmentId, data) {
    const res = await apiClient.post(`/assignments/${shipmentId}`, data);
    return res.data;
  },

  async getActiveAssignment(shipmentId) {
    const res = await apiClient.get(`/assignments/${shipmentId}`);
    return res.data;
  },

  async getAssignmentHistory(shipmentId) {
    const res = await apiClient.get(`/assignments/${shipmentId}/history`);
    return res.data;
  },

  async getAvailableDrivers() {
    const res = await apiClient.get('/assignments/available-drivers');
    return res.data;
  },

  async getAvailableVehicles(minCapacity) {
    const res = await apiClient.get('/assignments/available-vehicles', {
      params: minCapacity ? { minCapacity } : {},
    });
    return res.data;
  },
};
