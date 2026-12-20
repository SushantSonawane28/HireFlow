import axios from 'axios';
import api from './api';

export const dashboardService = {
  getStats: () => api.get('/dashboard/stats'),
  getAnalytics: () => api.get('/dashboard/analytics'),
  exportCSV: async () => {
    const token = localStorage.getItem('hireflow_token');
    const baseURL = import.meta.env.VITE_API_URL || '/api';
    const res = await axios.get(`${baseURL}/dashboard/export-csv`, {
      responseType: 'blob',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return res.data;
  },
};
