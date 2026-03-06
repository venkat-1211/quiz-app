import api from './api'

export const leaderboardService = {
  async getGlobalLeaderboard(limit = 50) {
    const response = await api.get('/leaderboard/global', { params: { limit } })
    return response.data
  },

  async getWeeklyLeaderboard(limit = 50) {
    const response = await api.get('/leaderboard/weekly', { params: { limit } })
    return response.data
  },

  async getMonthlyLeaderboard(limit = 50) {
    const response = await api.get('/leaderboard/monthly', { params: { limit } })
    return response.data
  },

  async getMyRank() {
    const response = await api.get('/leaderboard/my-rank')
    return response.data
  },

  async getMyAchievements() {
    const response = await api.get('/leaderboard/my-achievements')
    return response.data
  },

  async getMyStatistics() {
    const response = await api.get('/leaderboard/my-statistics')
    return response.data
  },

  async getTopByCategory(categoryId, limit = 10) {
    const response = await api.get(`/leaderboard/category/${categoryId}/top`, { params: { limit } })
    return response.data
  },
}