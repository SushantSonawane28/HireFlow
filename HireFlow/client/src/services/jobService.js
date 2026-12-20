import api from './api';

export const jobService = {
  list: (params = {}) => api.get('/jobs', { params }),
  get: (id) => api.get(`/jobs/${id}`),
  create: (payload) => api.post('/jobs', payload),
  update: (id, payload) => api.put(`/jobs/${id}`, payload),
  remove: (id, permanent = false) => api.delete(`/jobs/${id}`, { params: permanent ? { permanent: true } : {} }),
};
