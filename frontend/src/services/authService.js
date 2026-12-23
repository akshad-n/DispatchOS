import apiClient from './apiClient';

export const authService = {
  async register(data) {
    const res = await apiClient.post('/auth/register', data);
    return res.data;
  },

  async login(credentials) {
    const res = await apiClient.post('/auth/login', credentials);
    return res.data;
  },

  async logout() {
    const res = await apiClient.post('/auth/logout');
    return res.data;
  },

  async getCurrentUser() {
    const res = await apiClient.get('/auth/me');
    return res.data;
  },

  async updateProfile(profileData) {
    const res = await apiClient.put('/auth/profile', profileData);
    return res.data;
  },

  async verifyRolePing(role) {
    const normalized = role.toLowerCase();
    const res = await apiClient.get(`/${normalized}/ping`);
    return res.data;
  },
};
