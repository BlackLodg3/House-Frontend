import { createApiRequest } from './api_client.js';

const request = createApiRequest('/api/auth');

export const authApi = {
  login(name, password) {
    return request('/login', {
      method: 'POST',
      body: { name, password },
    });
  },
};
