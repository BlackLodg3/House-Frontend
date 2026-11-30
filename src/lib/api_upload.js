import { createApiRequest } from './api_client.js';

const request = createApiRequest('/api/upload');

export const uploadApi = {
  uploadTorrent(file, name, year) {
    const body = new FormData();
    body.append('file', file);
    body.append('name', name);
    body.append('year', String(year));

    return request('/new_movie', {
      method: 'POST',
      body,
    });
  },
};
