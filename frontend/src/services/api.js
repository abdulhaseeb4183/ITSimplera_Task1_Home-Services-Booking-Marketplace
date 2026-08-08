import axios from 'axios';

const API = axios.create({
  baseURL: '/api'
});

// Attach Authorization Bearer token to all requests if available
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('fixora_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export default API;
