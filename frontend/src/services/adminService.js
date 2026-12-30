import api from './api';

// Reuse the centralized api instance (handles Vercel same-origin /api proxy, timeouts, and retries)
export const getDashboardStats = async () => {
  const keys = [
    ['competitions', '/competitions'],
    ['programs', '/programs'],
    ['pathway', '/pathway'],
    ['stats', '/stats'],
    ['slides', '/slides'],
    ['teams', '/teams'],
    ['gallery', '/gallery'],
    ['testimonials', '/testimonials'],
    ['staff', '/staff'],
    ['contact', '/contact'],
    ['students', '/users/admin/all'],
  ];

  const results = await Promise.allSettled(keys.map(([, path]) => api.get(path)));
  const summary = {};

  keys.forEach(([key], idx) => {
    const res = results[idx];
    summary[key] =
      res.status === 'fulfilled' && Array.isArray(res.value?.data)
        ? res.value.data.length
        : 0;
  });

  return summary;
};

export default api;
