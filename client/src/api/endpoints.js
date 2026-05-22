import api from './request';

// ===== Auth =====
export const authApi = {
  login: (data) => api.post('/api/auth/login', data),
  getProfile: () => api.get('/api/auth/me'),
};

// ===== Upload =====
export const uploadApi = {
  uploadImage: (filePath, onProgress) => api.upload(filePath, onProgress),
};

// ===== Recognition =====
export const recognitionApi = {
  analyze: (imageUrl) => api.post('/api/recognition/analyze', { imageUrl }),
};

// ===== Search =====
export const searchApi = {
  searchByPhoto: (imageId, filterText) => api.post('/api/search/photo', { imageId, filterText }),
};

// ===== Products =====
export const productApi = {
  getDetail: (id) => api.get(`/api/products/${id}`),
  getSimilar: (id, limit = 10) => api.get(`/api/products/${id}/similar`, { limit }),
  getBatch: (ids) => api.post('/api/products/batch', { ids }),
};

// ===== Prices =====
export const priceApi = {
  compare: (productId) => api.post('/api/prices/compare', { productId }),
  getHistory: (productId, days = 90) => api.get(`/api/prices/history/${productId}`, { days }),
  refresh: (productId) => api.post(`/api/prices/refresh/${productId}`),
};

// ===== Filter =====
export const filterApi = {
  parse: (text) => api.post('/api/filter/parse', { text }),
};

// ===== Favorites =====
export const favoritesApi = {
  getList: () => api.get('/api/users/me/favorites'),
  add: (productId) => api.post(`/api/users/me/favorites/${productId}`),
  remove: (productId) => api.delete(`/api/users/me/favorites/${productId}`),
};

// ===== User =====
export const userApi = {
  getProfile: () => api.get('/api/users/me'),
  updateProfile: (data) => api.patch('/api/users/me', data),
};
