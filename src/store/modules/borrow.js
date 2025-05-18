import { getCurrentBorrowings, getBorrowHistory, returnBook, confirmReturn } from '@/api/borrow'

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
    const { data } = await getCurrentBorrowings()
    commit('SET_CURRENT_BORROWINGS', data)
    return data
  },
  async getBorrowHistory({ commit }) {
    const { data } = await getBorrowHistory()
    commit('SET_BORROW_HISTORY', data)
    return data
  },
  async returnBook(_, recordId) {
    const { data } = await returnBook(recordId)
    return data
  },
  async confirmReturn(_, recordId) {
    const { data } = await confirmReturn(recordId)
    return data
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}