const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Helper to make authenticated fetch requests.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Something went wrong');
  }

  return data;
}

export const api = {
  // Auth API
  login: async (email, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  register: async (userData) => {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  updateProfile: async (profileDetails) => {
    const data = await request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileDetails),
    });
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  },

  // Hospitals API
  getHospitals: async (filters = {}) => {
    const query = new URLSearchParams();
    if (filters.search) query.append('search', filters.search);
    if (filters.location) query.append('location', filters.location);
    if (filters.emergency) query.append('emergency', filters.emergency);
    if (filters.rating) query.append('rating', filters.rating);
    return request(`/hospitals?${query.toString()}`);
  },

  getHospitalDetails: async (id) => {
    return request(`/hospitals/${id}`);
  },

  // Doctors API
  getDoctors: async (filters = {}) => {
    const query = new URLSearchParams();
    if (filters.search) query.append('search', filters.search);
    if (filters.specialization) query.append('specialization', filters.specialization);
    if (filters.rating) query.append('rating', filters.rating);
    return request(`/hospitals/doctors?${query.toString()}`);
  },

  toggleFavoriteDoctor: async (doctorId) => {
    return request(`/hospitals/doctors/${doctorId}/favorite`, {
      method: 'POST'
    });
  },

  getFavoriteDoctors: async () => {
    return request('/hospitals/favorites/me');
  },

  // Appointments API
  bookAppointment: async (bookingData) => {
    return request('/appointments', {
      method: 'POST',
      body: JSON.stringify(bookingData)
    });
  },

  getAppointments: async () => {
    return request('/appointments/me');
  },

  cancelAppointment: async (id) => {
    return request(`/appointments/${id}/cancel`, {
      method: 'POST'
    });
  },

  rescheduleAppointment: async (id, date, timeSlot) => {
    return request(`/appointments/${id}/reschedule`, {
      method: 'POST',
      body: JSON.stringify({ date, timeSlot })
    });
  },

  getReceipt: async (id) => {
    return request(`/appointments/${id}/receipt`);
  },

  // Prescriptions & History
  getPrescriptions: async () => {
    return request('/patients/prescriptions');
  },

  getMedicalHistory: async () => {
    return request('/patients/medical-history');
  },

  // Notifications API
  getNotifications: async () => {
    return request('/notifications');
  },

  markNotificationRead: async (id) => {
    return request(`/notifications/${id}/read`, {
      method: 'POST'
    });
  },

  markAllNotificationsRead: async () => {
    return request('/notifications/read-all', {
      method: 'POST'
    });
  },

  deleteNotification: async (id) => {
    return request(`/notifications/${id}`, {
      method: 'DELETE'
    });
  }
};
