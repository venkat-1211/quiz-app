import api from './api'

export const dashboardService = {
  async getUserDashboard() {
    const response = await api.get('/dashboard/user')
    return response.data
  },

  async getAdminDashboard() {
    const response = await api.get('/admin/dashboard')
    return response.data
  },
}