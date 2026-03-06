import api from './api'

export const authService = {
  async login(email, password) {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },

  async register(userData) {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  async logout() {
    const response = await api.post('/auth/logout')
    return response.data
  },

  async getProfile() {
    const response = await api.get('/auth/me')
    return response.data
  },

  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  async updateProfile(userData) {
    const response = await api.put('/profile', userData);
    return response.data;
  },

  async resetPassword(data) {
    const response = await api.post('/auth/reset-password', data)
    return response.data
  },

  async socialLogin(provider, accessToken) {
    const response = await api.post(`/auth/social/${provider}`, { access_token: accessToken })
    return response.data
  },
}