import api from './api';

export const userService = {
  getAll: async (params = {}) => {
    const res = await api.get('/users', { params });
    return res.data;
  },

  getById: async (id) => {
    const res = await api.get(`/users/${id}`);
    return res.data;
  },

  create: async (data) => {
    const res = await api.post('/users', data);
    return res.data;
  },

  update: async (id, data) => {
    const res = await api.put(`/users/${id}`, data);
    return res.data;
  },

  delete: async (id) => {
    const res = await api.delete(`/users/${id}`);
    return res.data;
  },

  getMyProfile: async () => {
    const res = await api.get('/users/profile/me');
    return res.data;
  },

  updateMyProfile: async (data) => {
    const res = await api.put('/users/profile/me', data);
    return res.data;
  },
};
