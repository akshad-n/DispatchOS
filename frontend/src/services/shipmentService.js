import apiClient from './apiClient';

export const shipmentService = {
  async bookShipment(data) {
    const res = await apiClient.post('/shipments', data);
    return res.data;
  },

  async getShipments(params = {}) {
    const res = await apiClient.get('/shipments', { params });
    return res.data;
  },

  async getShipmentById(id) {
    const res = await apiClient.get(`/shipments/${id}`);
    return res.data;
  },

  async trackShipment(trackingNumber) {
    const res = await apiClient.get(`/shipments/tracking/${trackingNumber}`);
    return res.data;
  },

  async approveOrReject(id, decision) {
    const res = await apiClient.patch(`/shipments/${id}/approval`, decision);
    return res.data;
  },

  async estimateCost(type, weight) {
    const res = await apiClient.get('/shipments/estimate-cost', {
      params: { type, weight },
    });
    return res.data;
  },
};
