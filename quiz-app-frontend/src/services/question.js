import api from './api'

export const questionService = {
  async getQuestions(quizId) {
    const response = await api.get(`/admin/quizzes/${quizId}/questions`)
    return response.data
  },

  async getQuestion(id) {
    const response = await api.get(`/admin/questions/${id}`)
    return response.data
  },

  async createQuestion(data) {
    const response = await api.post('/admin/questions', data)
    return response.data
  },

  async updateQuestion(id, data) {
    const response = await api.put(`/admin/questions/${id}`, data)
    return response.data
  },

  async deleteQuestion(id) {
    const response = await api.delete(`/admin/questions/${id}`)
    return response.data
  },

  async bulkUpload(quizId, file) {
    const formData = new FormData()
    formData.append('quiz_id', quizId)
    formData.append('file', file)
    const response = await api.post('/admin/questions/bulk-upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return response.data
  },

  async reorderQuestions(quizId, order) {
    const response = await api.post(`/admin/questions/reorder/${quizId}`, { order })
    return response.data
  },

  async duplicateQuestion(id, targetQuizId) {
    const response = await api.post(`/admin/questions/${id}/duplicate`, { quiz_id: targetQuizId })
    return response.data
  },
}