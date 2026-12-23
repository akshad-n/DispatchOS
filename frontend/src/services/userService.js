import apiClient from './apiClient';

export const userService = {
  async getUsers(params = {}) {
    const res = await apiClient.get('/admin/users', { params });
    return res.data;
  },

  async createUser(data) {
    const res = await apiClient.post('/admin/users', data);
    return res.data;
  },

  async toggleUserStatus(id) {
    const res = await apiClient.patch(`/admin/users/${id}/toggle-status`);
    return res.data;
  },
};
