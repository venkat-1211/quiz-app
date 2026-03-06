import api from './api'

export const categoryService = {
  async getCategories(params = {}) {
    const response = await api.get('/categories', { params })
    return response.data
  },

  async getCategoriesWithCount() {
    const response = await api.get('/categories/with-count')
    return response.data
  },

  async getCategoryById(id) {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },

  async getCategoryBySlug(slug) {
    const response = await api.get(`/categories/slug/${slug}`)
    return response.data
  },

  async createCategory(data) {
    const response = await api.post('/admin/categories', data)
    return response.data
  },

  async updateCategory(id, data) {
    const response = await api.put(`/admin/categories/${id}`, data)
    return response.data
  },

  async deleteCategory(id) {
    const response = await api.delete(`/admin/categories/${id}`)
    return response.data
  },

  async reorderCategories(order) {
    const response = await api.post('/admin/categories/reorder', { order })
    return response.data
  },
}