import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Auth endpoints
export const authService = {
  login: (data) => api.post('/auth/login', data),
  registerPatient: (data) => api.post('/auth/register-patient', data),
  registerDoctor: (data) => api.post('/auth/register-doctor', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

// Doctors endpoints
export const doctorService = {
  getAll: (params) => api.get('/doctors', { params }),
  getFeatured: () => api.get('/doctors/featured'),
  getById: (id) => api.get(`/doctors/${id}`),
  getAvailableSlots: (id, date) => api.get(`/doctors/${id}/available-slots`, { params: { date } }),
  updateProfile: (data) => api.put('/doctors/profile', data)
};

// Appointments endpoints
export const appointmentService = {
  book: (data) => api.post('/appointments', data),
  getMyPatientAppointments: (params) => api.get('/appointments/my-appointments', { params }),
  getDoctorAppointments: (params) => api.get('/appointments/doctor-appointments', { params }),
  updateStatus: (id, data) => api.put(`/appointments/${id}/status`, data),
  cancel: (id) => api.put(`/appointments/${id}/cancel`)
};

// Medical Documents endpoints
export const documentService = {
  upload: (formData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getMyDocuments: () => api.get('/documents'),
  getPatientDocuments: (patientId) => api.get(`/documents/patient/${patientId}`),
  delete: (id) => api.delete(`/documents/${id}`)
};

// Admin endpoints
export const adminService = {
  getStats: () => api.get('/admin/stats'),
  getDoctors: () => api.get('/admin/doctors'),
  updateDoctorStatus: (id, status) => api.put(`/admin/doctors/${id}/status`, { status }),
  getPatients: () => api.get('/admin/patients'),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getAllAppointments: (params) => api.get('/admin/appointments', { params })
};

export default api;

