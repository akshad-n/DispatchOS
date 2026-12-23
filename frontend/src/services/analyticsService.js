import apiClient from './apiClient';

export const analyticsService = {
  async getDashboardStats() {
    const res = await apiClient.get('/analytics/dashboard');
    return res.data;
  },

  async getFinancialSummary(params = {}) {
    const res = await apiClient.get('/analytics/financial', { params });
    return res.data;
  },

  async getVehicleUtilization() {
    const res = await apiClient.get('/analytics/utilization');
    return res.data;
  },

  async getDriverPerformance() {
    const res = await apiClient.get('/analytics/driver-performance');
    return res.data;
  },

  async getAnalyticsReport(params = {}) {
    const res = await apiClient.get('/analytics/reports', { params });
    return res.data;
  },
};
