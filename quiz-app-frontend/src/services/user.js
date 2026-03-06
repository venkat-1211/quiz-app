import api from './api'

export const userService = {
  async getProfile() {
    const response = await api.get('/profile')
    return response.data
  },

  async updateProfile(data) {
    const response = await api.put('/profile', data)
    return response.data
  },

  async getAllUsers(params = {}) {
    const response = await api.get('/admin/users', { params })
    return response.data
  },

  async getUserById(id) {
    const response = await api.get(`/admin/users/${id}`)
    return response.data
  },

  async updateUser(id, data) {
    const response = await api.put(`/admin/users/${id}`, data)
    return response.data
  },

  async deleteUser(id) {
    const response = await api.delete(`/admin/users/${id}`)
    return response.data
  },
}