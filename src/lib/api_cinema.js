import { createApiRequest } from './api_client.js';

const request = createApiRequest('/api/cinema');

export const api = {
  listFlatmates() {
    return request('/flatmates');
  },

  getWatchList(userId) {
    return request('/movies/watch-list', { method: 'POST', body: { user_id: userId } });
  },

  addMovie(userId, movieName) {
    return request('/movies/new', {
      method: 'POST',
      body: { user_id: userId, movie_name: movieName },
    });
  },

  toggleWatch(userId, movieId, wants) {
    return request('/movies/toggle-status', {
      method: 'POST',
      body: { user_id: userId, movie_id: movieId, wants },
    });
  },

  spinPool(presentUserIds, strictAttendance, maxDuration) {
    return request('/movies/spin-pool', {
      method: 'POST',
      body: { present_user_ids: presentUserIds, strict_attendance: strictAttendance, max_duration: maxDuration},
    });
  },

  declareWinner(movieId, presentUserIds) {
    return request('/movies/winner', {
      method: 'POST',
      body: { movie_id: movieId, present_user_ids: presentUserIds },
    });
  },

  updateMovieLength(movieId, length) {
    return request('/movies/length', {
      method: 'POST',
      body: { movie_id: movieId, length: length },
    });
  },
};