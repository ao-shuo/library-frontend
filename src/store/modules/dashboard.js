import { getDashboardStats } from '@/api/dashboard'
import { getTopBorrowedBooks, getBorrowingTrends } from '@/api/recommendation'

const state = {
  stats: null,
  topBooks: [],
  borrowTrends: []
}

const mutations = {
  SET_STATS(state, stats) {
    state.stats = stats
  },
  SET_TOP_BOOKS(state, books) {
    state.topBooks = books
  },
  SET_BORROW_TRENDS(state, trends) {
    state.borrowTrends = trends
  }
}

const actions = {
  // 获取仪表盘统计数据
  async getStats({ commit }) {
    try {
      const response = await getDashboardStats()
      if (response) {
        const data = response.data || response
        commit('SET_STATS', data)
        return data
      }
      return null
    } catch (error) {
      console.error('获取仪表盘数据失败:', error)
      return null
    }
  },
  
  // 获取热门借阅图书
  async getTopBooks({ commit }, limit = 10) {
    try {
      const response = await getTopBorrowedBooks(limit)
      const books = response.data || response
      commit('SET_TOP_BOOKS', books)
      return books
    } catch (error) {
      console.error('获取热门图书失败:', error)
      return []
    }
  },
  
  // 获取借阅趋势
  async getBorrowTrend({ commit }, { days = 30 } = {}) {
    try {
      const response = await getBorrowingTrends(days)
      const trends = response.data || response
      commit('SET_BORROW_TRENDS', trends)
      return trends
    } catch (error) {
      console.error('获取借阅趋势失败:', error)
      return []
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}