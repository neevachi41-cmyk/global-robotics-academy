import axios from 'axios';

const DEFAULT_REMOTE_API = 'https://global-robotics-academy-1.onrender.com/api';

function normalizeApiBaseUrl(raw) {
  const base = (raw || DEFAULT_REMOTE_API).trim().replace(/\/+$/, '');
  return base.endsWith('/api') ? base : `${base}/api`;
}

// On Vercel deployments, route through same-origin /api rewrite (eliminates CORS & preflights completely).
// On local Vite dev/preview when VITE_API_URL is unset or points to localhost:5000, also route through /api
// so Vite's smart proxy uses localhost:5000 if running or seamlessly forwards to Render without ERR_CONNECTION_REFUSED.
const host = typeof window !== 'undefined' ? window.location.hostname : '';
const isVercelHost = /\.vercel\.app$/i.test(host);
const isLocalHost =
  host === 'localhost' ||
  host === '127.0.0.1' ||
  /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);
const rawEnvApi = (import.meta.env.VITE_API_URL || '').trim();
const pointsToLocal5000 = /^https?:\/\/(localhost|127\.0\.0\.1):5000(\/|$)/i.test(rawEnvApi);

export const API_BASE_URL =
  isVercelHost || (isLocalHost && (!rawEnvApi || pointsToLocal5000))
    ? '/api'
    : normalizeApiBaseUrl(rawEnvApi);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000, // Allow time for cold-starting cloud backends (Render/Railway)
});

// Add auth token and only attach Content-Type when sending a body (avoids unnecessary CORS preflights)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('adminToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  const method = (config.method || 'get').toLowerCase();
  if (method !== 'get' && method !== 'head' && !config.headers['Content-Type']) {
    config.headers['Content-Type'] = 'application/json';
  }
  return config;
});

// Add response interceptor with automatic cold-start retry for sleeping cloud backends (Render)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error?.config;
    const method = (config?.method || 'get').toLowerCase();
    const isTransientNetwork =
      error.code === 'ERR_NETWORK' ||
      error.code === 'ECONNABORTED' ||
      (error.response?.status >= 502 && error.response?.status <= 504);

    if (config && method === 'get' && isTransientNetwork && (config._retryCount || 0) < 3) {
      config._retryCount = (config._retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, config._retryCount * 4000));
      return api(config);
    }

    if (isTransientNetwork) {
      console.warn('API connection failed - using fallback data');
    }
    if (
      error.response?.status === 401 &&
      typeof window !== 'undefined' &&
      window.location.pathname.startsWith('/admin') &&
      !window.location.pathname.startsWith('/admin/login')
    ) {
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
      window.location.href = '/admin/login';
    }
    return Promise.reject(error);
  }
);

// Competitions API
export const competitionsAPI = {
  getAll: () => api.get('/competitions'),
  getAdminAll: () => api.get('/competitions/admin'),
  getById: (id) => api.get(`/competitions/${id}`),
  create: (data) => api.post('/competitions', data),
  update: (id, data) => api.put(`/competitions/${id}`, data),
  delete: (id) => api.delete(`/competitions/${id}`),
};

// Programs API
export const programsAPI = {
  getAll: () => api.get('/programs'),
  getAdminAll: () => api.get('/programs/admin'),
  getById: (id) => api.get(`/programs/${id}`),
  create: (data) => api.post('/programs', data),
  update: (id, data) => api.put(`/programs/${id}`, data),
  delete: (id) => api.delete(`/programs/${id}`),
};

// Pathway Boxes API
export const pathwayAPI = {
  getAll: () => api.get('/pathway'),
  getAdminAll: () => api.get('/pathway/admin'),
  getById: (id) => api.get(`/pathway/${id}`),
  create: (data) => api.post('/pathway', data),
  update: (id, data) => api.put(`/pathway/${id}`, data),
  delete: (id) => api.delete(`/pathway/${id}`),
};

// Stats Boxes API
export const statsAPI = {
  getAll: () => api.get('/stats'),
  getAdminAll: () => api.get('/stats/admin'),
  getById: (id) => api.get(`/stats/${id}`),
  create: (data) => api.post('/stats', data),
  update: (id, data) => api.put(`/stats/${id}`, data),
  delete: (id) => api.delete(`/stats/${id}`),
};

// Teams API
export const teamsAPI = {
  getAll: () => api.get('/teams'),
  getAdminAll: () => api.get('/teams/admin'),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
};

// Gallery API
export const galleryAPI = {
  getAll: () => api.get('/gallery'),
  getAdminAll: () => api.get('/gallery/admin'),
  getById: (id) => api.get(`/gallery/${id}`),
  create: (data) => api.post('/gallery', data),
  update: (id, data) => api.put(`/gallery/${id}`, data),
  delete: (id) => api.delete(`/gallery/${id}`),
};

// Slideshows API
export const slidesAPI = {
  getBySection: (section) => api.get('/slides', { params: section ? { section } : {} }),
  getAdminAll: (section) => api.get('/slides/admin', { params: section ? { section } : {} }),
  getById: (id) => api.get(`/slides/${id}`),
  create: (data) => api.post('/slides', data),
  update: (id, data) => api.put(`/slides/${id}`, data),
  delete: (id) => api.delete(`/slides/${id}`),
};

// Testimonials API
export const testimonialsAPI = {
  getAll: () => api.get('/testimonials'),
  getAdminAll: () => api.get('/testimonials/admin'),
  create: (data) => api.post('/testimonials', data),
  update: (id, data) => api.put(`/testimonials/${id}`, data),
  delete: (id) => api.delete(`/testimonials/${id}`),
};

// GRA Staff / People API
export const staffAPI = {
  getAll: () => api.get('/staff'),
  getAdminAll: () => api.get('/staff/admin'),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  delete: (id) => api.delete(`/staff/${id}`),
};

// Our Services Boxes API
export const servicesAPI = {
  getAll: () => api.get('/services'),
  getAdminAll: () => api.get('/services/admin'),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};

// Site Settings API (Hero video / poster)
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data) => api.put('/settings', data),
};

// Contact API
export const contactAPI = {
  getAll: () => api.get('/contact'),
  getById: (id) => api.get(`/contact/${id}`),
  create: (data) => api.post('/contact', data),
  update: (id, data) => api.put(`/contact/${id}`, data),
  delete: (id) => api.delete(`/contact/${id}`),
};

// Admin API
export const adminAPI = {
  login: (credentials) => api.post('/admin/login', credentials),
  verify2FA: (data) => api.post('/admin/verify-2fa', data),
  getMe: () => api.get('/admin/me'),
  setup2FA: () => api.post('/admin/2fa/setup'),
  enable2FA: (code) => api.post('/admin/2fa/enable', { code }),
  disable2FA: (password) => api.post('/admin/2fa/disable', { password }),
  create: (data) => api.post('/admin', data),
  getAll: () => api.get('/admin'),
  getById: (id) => api.get(`/admin/${id}`),
  update: (id, data) => api.put(`/admin/${id}`, data),
  delete: (id) => api.delete(`/admin/${id}`),
};

// Error Tracking API
export const errorsAPI = {
  report: (data) => api.post('/errors/report', data),
  getAll: () => api.get('/errors'),
  resolve: (id) => api.put(`/errors/${id}/resolve`),
  delete: (id) => api.delete(`/errors/${id}`),
  clearResolved: () => api.delete('/errors/resolved/all'),
};

const studentHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('userToken') : '';
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Student / User Account & Course Progress API
export const studentAPI = {
  signup: (data) => api.post('/users/signup', data),
  login: (credentials) => api.post('/users/login', credentials),
  getMe: () => api.get('/users/me', { headers: studentHeaders() }),
  updateMe: (data) => api.put('/users/me', data, { headers: studentHeaders() }),
  enrollCourse: (courseData) =>
    api.post('/users/me/courses/enroll', courseData, { headers: studentHeaders() }),
  updateCourseProgress: (slug, data) =>
    api.put(`/users/me/courses/${encodeURIComponent(slug)}/progress`, data, {
      headers: studentHeaders(),
    }),
  // Admin student management
  getAllStudents: () => api.get('/users/admin/all'),
  assignCourse: (userId, courseData) => api.post(`/users/admin/${userId}/courses`, courseData),
  updateStudentCourse: (userId, courseId, data) =>
    api.put(`/users/admin/${userId}/courses/${courseId}`, data),
  removeStudentCourse: (userId, courseId) =>
    api.delete(`/users/admin/${userId}/courses/${courseId}`),
  deleteStudent: (userId) => api.delete(`/users/admin/${userId}`),
};

export default api;