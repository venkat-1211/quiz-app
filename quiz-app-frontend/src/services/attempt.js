import api from './api'

export const attemptService = {
  async startAttempt(quizId) {
    const response = await api.post('/attempts/start', { quiz_id: quizId })
    return response.data
  },

  async submitAnswer(attemptId, questionId, optionId, timeSpent = null) {
    const response = await api.post(`/attempts/${attemptId}/answers`, {
      question_id: questionId,
      option_id: optionId,
      time_spent: timeSpent,
    })
    return response.data
  },

  async flagQuestion(attemptId, questionId, flagged) {
    const response = await api.post(`/attempts/${attemptId}/questions/${questionId}/flag`, {
      flagged,
    })
    return response.data
  },

  async completeAttempt(attemptId) {
    const response = await api.post(`/attempts/${attemptId}/complete`)
    return response.data
  },

  async getAttemptDetails(attemptId) {
    const response = await api.get(`/attempts/${attemptId}`)
    return response.data
  },

  async getMyAttempts(params = {}) {
    const response = await api.get('/attempts/my', { params })
    return response.data
  },

  async getProgress(quizId) {
    const response = await api.get(`/attempts/progress/${quizId}`)
    return response.data
  },
}