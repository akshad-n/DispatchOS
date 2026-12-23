import apiClient from './apiClient';

export const trackingService = {
  /**
   * Public tracking: retrieves sanitized tracking info and event history by tracking number.
   * Does not require authentication or expose customer PII.
   */
  async getPublicTracking(trackingNumber) {
    const response = await apiClient.get(`/tracking/${encodeURIComponent(trackingNumber.trim())}`);
    return response.data;
  },

  /**
   * Authenticated tracking history for a specific shipment ID.
   */
  async getShipmentTracking(shipmentId) {
    const response = await apiClient.get(`/tracking/shipments/${shipmentId}`);
    return response.data;
  },

  /**
   * Manager / Admin / Driver status update.
   */
  async updateStatus(shipmentId, payload) {
    const response = await apiClient.put(`/tracking/shipments/${shipmentId}/status`, payload);
    return response.data;
  },

  /**
   * Active deliveries for the currently authenticated driver.
   */
  async getDriverDeliveries() {
    const response = await apiClient.get('/driver/deliveries');
    return response.data;
  },

  /**
   * Driver status update endpoint.
   */
  async updateDriverDeliveryStatus(shipmentId, payload) {
    const response = await apiClient.put(`/driver/deliveries/${shipmentId}/status`, payload);
    return response.data;
  },
};
