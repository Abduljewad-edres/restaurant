import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 — refresh token or logout
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const { data } = await axios.post('/api/auth/refresh', { refreshToken });
          localStorage.setItem('token', data.token);
          original.headers.Authorization = `Bearer ${data.token}`;
          return api(original);
        } catch {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// ─── Auth ───────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// ─── Menu ────────────────────────────────────────────────
export const menuAPI = {
  getCategories: (params) => api.get('/menu/categories', { params }),
  createCategory: (data) => api.post('/menu/categories', data),
  updateCategory: (id, data) => api.put(`/menu/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/menu/categories/${id}`),
  getItems: (params) => api.get('/menu/items', { params }),
  getItem: (id) => api.get(`/menu/items/${id}`),
  // createItem & updateItem accept FormData (multipart) or plain object
  createItem: (data) => api.post('/menu/items', data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
  }),
  updateItem: (id, data) => api.put(`/menu/items/${id}`, data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
  }),
  deleteItem: (id) => api.delete(`/menu/items/${id}`),
};

// ─── Tables ──────────────────────────────────────────────
export const tableAPI = {
  getAll: (params) => api.get('/tables', { params }),
  get: (id) => api.get(`/tables/${id}`),
  create: (data) => api.post('/tables', data),
  update: (id, data) => api.put(`/tables/${id}`, data),
  updateStatus: (id, status) => api.patch(`/tables/${id}/status`, { status }),
  delete: (id) => api.delete(`/tables/${id}`),
};

// ─── Reservations ─────────────────────────────────────────
export const reservationAPI = {
  getAvailableTables: (params) => api.get('/reservations/available-tables', { params }),
  getAll:   (params) => api.get('/reservations', { params }),
  getMy:    ()       => api.get('/reservations/my'),
  create:   (data)   => api.post('/reservations', data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {},
  }),
  updateStatus: (id, data) => api.put(`/reservations/${id}/status`, data),
  cancel:   (id)     => api.patch(`/reservations/${id}/cancel`),
};

// ─── Orders ───────────────────────────────────────────────
export const orderAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getMy: () => api.get('/orders/my'),
  getKitchen: () => api.get('/orders/kitchen'),
  get: (id) => api.get(`/orders/${id}`),
  // Public: search by order number string (no auth)
  track: (orderNumber) => api.get(`/orders/track/${encodeURIComponent(orderNumber)}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, data) => api.patch(`/orders/${id}/status`, data),
  // Upload payment receipt image
  uploadReceipt: (id, file) => {
    const fd = new FormData();
    fd.append('receipt', file);
    return api.patch(`/orders/${id}/receipt`, fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// ─── Payments ─────────────────────────────────────────────
export const paymentAPI = {
  getAll:        (params) => api.get('/payments', { params }),
  getStats:      (params) => api.get('/payments/methods', { params }),
  getUnpaidOrders: ()     => api.get('/payments/unpaid-orders'),
  process:       (data)   => api.post('/payments', data),
  getReceipt:    (id)     => api.get(`/payments/${id}/receipt`),
};

// ─── Inventory ────────────────────────────────────────────
export const inventoryAPI = {
  getIngredients: (params) => api.get('/inventory/ingredients', { params }),
  createIngredient: (data) => api.post('/inventory/ingredients', data),
  updateIngredient: (id, data) => api.put(`/inventory/ingredients/${id}`, data),
  deleteIngredient: (id) => api.delete(`/inventory/ingredients/${id}`),
  getTransactions: (params) => api.get('/inventory/transactions', { params }),
  recordTransaction: (data) => api.post('/inventory/transactions', data),
};

// ─── Employees ────────────────────────────────────────────
export const employeeAPI = {
  getAll: (params) => api.get('/employees', { params }),
  get: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  resetPassword: (id, data) => api.patch(`/employees/${id}/reset-password`, data),
};

// ─── Expenses ─────────────────────────────────────────────
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
};

// ─── Analytics ────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getSales: (params) => api.get('/analytics/sales', { params }),
  getOrders: (params) => api.get('/analytics/orders', { params }),
  getSettings: () => api.get('/analytics/settings'),
  updateSettings: (data) => api.put('/analytics/settings', data),
};

// ─── Reviews ──────────────────────────────────────────────
export const reviewAPI = {
  getAll: () => api.get('/reviews'),
  create: (data) => api.post('/reviews', data),
  moderate: (id, data) => api.patch(`/reviews/${id}/moderate`, data),
};

// ─── Notifications ────────────────────────────────────────
export const notificationAPI = {
  getMy: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

// ─── Contact Messages ─────────────────────────────────────
export const contactAPI = {
  submit: (data) => api.post('/contact', data),
  getAll: (params) => api.get('/contact', { params }),
  get: (id) => api.get(`/contact/${id}`),
  markRead: (id, isRead = true) => api.patch(`/contact/${id}/read`, { isRead }),
  markAllRead: () => api.patch('/contact/mark-all-read'),
  reply: (id, reply) => api.patch(`/contact/${id}/reply`, { reply }),
  delete: (id) => api.delete(`/contact/${id}`),
};
