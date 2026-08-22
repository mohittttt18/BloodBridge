const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('bloodbridge_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, config);
    const data = await res.json();

    if (!res.ok) {
      const error = new Error(data.message || 'Something went wrong');
      error.status = res.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    console.error(`API Error on [${options.method || 'GET'}] ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Authentication & Profile
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getMe: () => request('/auth/me'),
    updateProfile: (updates) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(updates) }),
    getNotifications: () => request('/auth/notifications'),
    markNotificationRead: (id) => request(`/auth/notifications/${id}/read`, { method: 'PUT' }),
    markAllNotificationsRead: () => request('/auth/notifications/read-all', { method: 'PUT' })
  },

  // Real-time Inventory
  inventory: {
    getInventory: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/inventory${qs ? '?' + qs : ''}`);
    },
    getMyStock: () => request('/inventory/my-stock'),
    updateStock: (data) => request('/inventory/update', { method: 'POST', body: JSON.stringify(data) }),
    adjustStock: (id, delta, reason) => request(`/inventory/${id}/adjust`, {
      method: 'PATCH',
      body: JSON.stringify({ delta, reason })
    })
  },

  // Emergency Requests & AI Triage
  requests: {
    previewAI: (formData) => request('/requests/ai-preview', { method: 'POST', body: JSON.stringify(formData) }),
    create: (data) => request('/requests', { method: 'POST', body: JSON.stringify(data) }),
    getAll: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/requests${qs ? '?' + qs : ''}`);
    },
    getById: (id) => request(`/requests/${id}`),
    getMyRequests: () => request('/requests/my-requests'),
    updateStatus: (id, status, extra = {}) => request(`/requests/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, ...extra })
    })
  },

  // Intelligent Donor Matching
  donors: {
    getAll: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/donors${qs ? '?' + qs : ''}`);
    },
    match: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/donors/match${qs ? '?' + qs : ''}`);
    },
    toggleAvailability: (isAvailable) => request('/donors/availability', {
      method: 'PUT',
      body: JSON.stringify({ isAvailable })
    }),
    recordDonation: (donorId) => request('/donors/record-donation', {
      method: 'POST',
      body: JSON.stringify({ donorId })
    }),
    alertDonor: (id, payload) => request(`/donors/${id}/alert`, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
  },

  // Analytics
  analytics: {
    getOverview: () => request('/analytics/overview')
  },

  // Admin
  admin: {
    getSummary: () => request('/admin/summary'),
    getUsers: (params = {}) => {
      const qs = new URLSearchParams(params).toString();
      return request(`/admin/users${qs ? '?' + qs : ''}`);
    },
    toggleUserStatus: (id, isActive) => request(`/admin/users/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ isActive })
    }),
    deleteUser: (id) => request(`/admin/users/${id}`, { method: 'DELETE' })
  }
};

export default api;
