import api from './api';

export const applicationService = {
  list: (params = {}) => api.get('/applications', { params }),
  apply: ({ job, candidate, coverNote, resume }) => {
    const fd = new FormData();
    fd.append('job', job);
    if (candidate) fd.append('candidate', candidate);
    if (coverNote) fd.append('coverNote', coverNote);
    if (resume) fd.append('resume', resume);
    return api.post('/applications', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  updateStatus: (id, status, note = '') =>
    api.patch(`/applications/${id}/status`, { status, note }),
  addNote: (id, text) => api.post(`/applications/${id}/notes`, { text }),
};
