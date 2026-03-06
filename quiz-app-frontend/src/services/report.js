import api from './api'

export const reportService = {
  async getUserPerformance(params = {}) {
    const response = await api.get('/admin/reports/user-performance', { params })
    return response.data
  },

  async getQuizPerformance(params = {}) {
    const response = await api.get('/admin/reports/quiz-performance', { params })
    return response.data
  },

  async getDropOffAnalysis(params = {}) {
    const response = await api.get('/admin/reports/drop-off-analysis', { params })
    return response.data
  },

  async exportReports(params = {}) {
    const response = await api.get('/admin/reports/export', { 
      params,
      responseType: 'blob',
    })
    return response.data
  },
}