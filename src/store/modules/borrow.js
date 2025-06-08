/* eslint-disable */
import { getUserBorrowRecords, getAllBorrowRecords, returnBook, getOverdueBooks } from '@/api/borrow'

const state = {
  currentBorrowings: [],
  borrowHistory: []
}

const mutations = {
  SET_CURRENT_BORROWINGS(state, borrowings) {
    state.currentBorrowings = borrowings
  },
  SET_BORROW_HISTORY(state, history) {
    state.borrowHistory = history
  }
}

const actions = {
  async getCurrentBorrowings({ commit }) {
    try {
      const data = await getUserBorrowRecords()
      commit('SET_CURRENT_BORROWINGS', data)
      return data
    } catch (error) {
      console.error('Failed to get current borrowings:', error)
      return []
    }
  },
  async getBorrowHistory({ commit }) {
    try {
      const data = await getAllBorrowRecords()
      commit('SET_BORROW_HISTORY', data)
      return data
    } catch (error) {
      console.error('Failed to get borrow history:', error)
      return []
    }
  },
  async returnBook(_, recordId) {
    return await returnBook(recordId)
  },
  async getOverdueBooks({ commit }) {
    try {
      const response = await getOverdueBooks();
      return response;
    } catch (error) {
      console.error('获取逾期图书失败:', error);
      throw error;
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
