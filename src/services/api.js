import axios from 'axios';

const API_URL = 'http://51.21.244.11:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to all requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('username');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  signup: async (data) => {
    const response = await api.post('/auth/signup', data);
    if (response.data.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('username', data.username);
    }
    return response.data;
  },
  
  login: async (data) => {
    const response = await api.post('/auth/login', data);
    if (response.data.success && response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.userId);
      localStorage.setItem('username', data.username);
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
  },
  
  getProfile: () => api.get('/users/me').then(res => res.data),
};

// User APIs
export const userAPI = {
  getByUsername: (username) => api.get(`/users/${username}`).then(res => res.data),
  searchUsers: (query, limit = 10) => api.get(`/search/users?q=${query}&limit=${limit}`).then(res => res.data),
};

// Post APIs
export const postAPI = {
  create: (text) => api.post('/posts', { text }).then(res => res.data),
  getById: (id) => api.get(`/posts/${id}`).then(res => res.data),
  like: (id) => api.post(`/posts/${id}/like`).then(res => res.data),
  comment: (id, text) => api.post(`/posts/${id}/comment`, { text }).then(res => res.data),
  getComments: (id) => api.get(`/posts/${id}/comments`).then(res => res.data),
};

// Feed APIs
export const feedAPI = {
  home: (limit = 20) => api.get(`/feed/home?limit=${limit}`).then(res => res.data),
  explore: (limit = 20) => api.get(`/feed/explore?limit=${limit}`).then(res => res.data),
};

// Follow APIs
export const followAPI = {
  follow: (username) => api.post(`/follow/${username}`).then(res => res.data),
  unfollow: (username) => api.delete(`/follow/${username}`).then(res => res.data),
  getRequests: () => api.get('/follow-requests').then(res => res.data),
  acceptRequest: (id) => api.post(`/follow-requests/${id}/accept`).then(res => res.data),
  rejectRequest: (id) => api.post(`/follow-requests/${id}/reject`).then(res => res.data),
};

// Search APIs
export const searchAPI = {
  users: (query, limit = 10) => api.get(`/search/users?q=${query}&limit=${limit}`).then(res => res.data),
  hashtag: (tag, limit = 20) => api.get(`/search/hashtag/${tag}?limit=${limit}`).then(res => res.data),
};

// PlotTwist APIs
export const plotTwistAPI = {
  createThread: (sentence) => api.post('/plottwist/thread', { sentence }).then(res => res.data),
  continueThread: (nodeId, sentence) => api.post(`/plottwist/${nodeId}/continue`, { sentence }).then(res => res.data),
  getTopThreads: (limit = 10) => api.get(`/plottwist/top?limit=${limit}`).then(res => res.data),
  getChildren: (nodeId, limit = 10) => api.get(`/plottwist/${nodeId}/children?limit=${limit}`).then(res => res.data),
};

export default api;