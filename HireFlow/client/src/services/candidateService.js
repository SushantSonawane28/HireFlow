import api from './api';

export const candidateService = {
  list: (params = {}) => api.get('/candidates', { params }),
  get: (id) => api.get(`/candidates/${id}`),
  create: (payload) => api.post('/candidates', payload),
  update: (id, payload) => api.put(`/candidates/${id}`, payload),
  archive: (id) => api.delete(`/candidates/${id}`),
  uploadResume: (id, file) => {
    const fd = new FormData();
    fd.append('resume', file);
    return api.post(`/candidates/${id}/resume`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getMe: () => api.get('/candidates/me'),
  updateMe: (payload) => api.put('/candidates/me', payload),
  uploadMyResume: (file) => {
    const fd = new FormData();
    fd.append('resume', file);
    return api.post('/candidates/me/resume', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};
