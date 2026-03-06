import api from './api'

export const quizService = {
  async getPublishedQuizzes(params = {}) {
    const response = await api.get('/quizzes/published', { params })
    return response.data
  },

  async getAllQuizzes(params = {}) {
    const response = await api.get('/quizzes', { params })
    return response.data
  },

  async getQuizById(id) {
    const response = await api.get(`/quizzes/${id}`)
    return response.data
  },

  async getQuizBySlug(slug) {
    const response = await api.get(`/quizzes/slug/${slug}`)
    return response.data
  },

  async createQuiz(data) {
    const formData = new FormData()
    Object.keys(data).forEach(key => {
      if (data[key] !== null && data[key] !== undefined) {
        formData.append(key, data[key])
      }
    })
    const response = await api.post('/admin/quizzes', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  async updateQuiz(id, data) {
    const response = await api.put(`/admin/quizzes/${id}`, data)
    return response.data
  },

  async deleteQuiz(id) {
    const response = await api.delete(`/admin/quizzes/${id}`)
    return response.data
  },

  async publishQuiz(id) {
    const response = await api.post(`/admin/quizzes/${id}/publish`)
    return response.data
  },

  async unpublishQuiz(id) {
    const response = await api.post(`/admin/quizzes/${id}/unpublish`)
    return response.data
  },

  async getPopularQuizzes(limit = 10) {
    const response = await api.get('/quizzes/popular', { params: { limit } })
    return response.data
  },

  async searchQuizzes(query, params = {}) {
    const response = await api.get('/quizzes/search', { params: { q: query, ...params } })
    return response.data
  },

  async getQuizzesByCategory(categoryId, params = {}) {
    const response = await api.get(`/quizzes/category/${categoryId}`, { params })
    return response.data
  },
}