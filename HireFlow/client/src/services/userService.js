import api from './api';

export const userService = {
  list: (params = {}) => api.get('/users', { params }),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }),
  toggleStatus: (id, isActive) => api.patch(`/users/${id}/status`, { isActive }),
};
