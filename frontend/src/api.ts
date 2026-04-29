import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/register', data),

  login: (data: { email: string; password: string }) =>
    api.post('/login', data),

  getUser: () => api.get('/user'),

  getProfile: () => api.get('/profile'),
};

export const tasksAPI = {
  getTasks: () => api.get('/tasks'),
  createTask: (data: Record<string, any>) => api.post('/tasks', data),
  updateTask: (taskId: string, data: Record<string, any>) => api.patch(`/tasks/${taskId}`, data),
  deleteTask: (taskId: string) => api.delete(`/tasks/${taskId}`),
};

export default api;