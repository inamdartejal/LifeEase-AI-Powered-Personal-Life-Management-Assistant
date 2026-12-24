import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lifeease_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to reach the server. Please try again.';

    if (status === 401 && !error.config?.url?.includes('/auth/login')) {
      window.dispatchEvent(new CustomEvent('lifeease:unauthorized'));
    }

    return Promise.reject(Object.assign(new Error(message), { status, raw: error }));
  }
);

export const fetchAuthenticatedFileUrl = async (documentId) => {
  const response = await api.get(`/documents/${documentId}/file`, {
    responseType: 'blob',
  });
  return {
    url: URL.createObjectURL(response.data),
    contentType: response.headers['content-type'] || response.data.type,
  };
};

export default api;
