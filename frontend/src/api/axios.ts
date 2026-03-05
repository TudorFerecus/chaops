import axios from 'axios';
import toast from 'react-hot-toast';
import keycloak from '../config/keycloak';

const apiParams = {
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    'http://localhost:8080/api/v1/frontend',
  headers: {
    'Content-Type': 'application/json',
  },
};

export const apiClient = axios.create(apiParams);

export const rootApiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL
    ? import.meta.env.VITE_API_BASE_URL.replace('/api/v1', '')
    : 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    if (keycloak.token) {
      try {
        await keycloak.updateToken(30);
        config.headers['Authorization'] = `Bearer ${keycloak.token}`;
      } catch (error) {
        console.error('Failed to refresh token before request', error);
        keycloak.login();
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

const replaceNewlines = (obj: unknown): unknown => {
  if (typeof obj === 'string') {
    return obj.replace(/\\n/g, '\n');
  } else if (Array.isArray(obj)) {
    return obj.map(replaceNewlines);
  } else if (obj !== null && typeof obj === 'object') {
    const newObj: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      newObj[key] = replaceNewlines(value);
    }
    return newObj;
  }
  return obj;
};

apiClient.interceptors.response.use(
  (response) => {
    if (response.data) {
      response.data = replaceNewlines(response.data);
    }
    return response;
  },
  (error) => {
    if (error.response) {
      const status = error.response.status;
      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        'An unexpected error occurred';

      switch (status) {
        case 400:
          toast.error(`Bad Request: ${message}`);
          break;
        case 401:
          toast.error('Unauthorized access. Please log in.');
          console.log('Unauthorized access');
          break;
        case 403:
          toast.error('You do not have permission for this action.');
          break;
        case 404:
          toast.error(`Not Found: ${message}`);
          break;
        case 500:
          toast.error('Internal Server Error. Please try again');
          break;
        default:
          toast.error(`Error ${status}: ${message}`);
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection');
    } else {
      toast.error(`Error: ${error.message}`);
    }
    return Promise.reject(error);
  },
);

export default apiClient;
