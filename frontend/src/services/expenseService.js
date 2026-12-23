import apiClient from './apiClient';

export const expenseService = {
  async getExpenses(params = {}) {
    const res = await apiClient.get('/expenses', { params });
    return res.data;
  },

  async getExpensesByCategory(params = {}) {
    const res = await apiClient.get('/expenses/by-category', { params });
    return res.data;
  },

  async logExpense(data) {
    const res = await apiClient.post('/expenses', data);
    return res.data;
  },

  async updateExpense(id, data) {
    const res = await apiClient.put(`/expenses/${id}`, data);
    return res.data;
  },

  async updateExpenseStatus(id, status) {
    const res = await apiClient.patch(`/expenses/${id}/status`, null, { params: { status } });
    return res.data;
  },

  async deleteExpense(id) {
    const res = await apiClient.delete(`/expenses/${id}`);
    return res.data;
  },
};
