import api from './client.js';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (username, password) => data(api.post('/auth/login', { username, password })),
  register: (username, email, password) => data(api.post('/auth/register', { username, email, password })),
};

export const dramaApi = {
  search: (params) => data(api.get('/dramas', { params })),
  trending: () => data(api.get('/dramas/trending')),
  latest: () => data(api.get('/dramas/latest')),
  get: (id) => data(api.get(`/dramas/${id}`)),
  episodes: (id) => data(api.get(`/dramas/${id}/episodes`)),
  reviews: (id) => data(api.get(`/dramas/${id}/reviews`)),
  similar: (id) => data(api.get(`/dramas/${id}/similar`)),
  filters: () => data(api.get('/filters')),
  me: (id) => data(api.get(`/dramas/${id}/me`)),
  postReview: (id, review) => data(api.post(`/dramas/${id}/reviews`, review)),
};

export const watchApi = {
  items: (list) => data(api.get('/watchlist', { params: { list } })),
  counts: () => data(api.get('/watchlist/counts')),
  set: (dramaId, listStatus) => data(api.put(`/watchlist/${dramaId}`, { listStatus })),
  remove: (dramaId) => data(api.delete(`/watchlist/${dramaId}`)),
};

export const adminApi = {
  upload: (file, onProgress) => {
    const body = new FormData();
    body.append('file', file);
    return data(api.post('/admin/uploads', body, {
      onUploadProgress: (e) => e.total && onProgress(Math.round((e.loaded / e.total) * 100)),
    }));
  },
  stats: () => data(api.get('/admin/stats')),
  create: (body) => data(api.post('/admin/dramas', body)),
  update: (id, body) => data(api.put(`/admin/dramas/${id}`, body)),
  remove: (id) => data(api.delete(`/admin/dramas/${id}`)),
  addGenre: (name) => data(api.post('/admin/genres', { name })),
  removeGenre: (id) => data(api.delete(`/admin/genres/${id}`)),
  addEpisode: (dramaId, body) => data(api.post(`/admin/dramas/${dramaId}/episodes`, body)),
  updateEpisode: (id, body) => data(api.put(`/admin/episodes/${id}`, body)),
  removeEpisode: (id) => data(api.delete(`/admin/episodes/${id}`)),
  reviews: () => data(api.get('/admin/reviews')),
  removeReview: (id) => data(api.delete(`/admin/reviews/${id}`)),
};
