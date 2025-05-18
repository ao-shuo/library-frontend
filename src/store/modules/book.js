import { getAllBooks, getRecommendedBooks, searchBooks, borrowBook } from '@/api/book'

const state = {
  books: [],
  recommendedBooks: [],
  searchResults: []
}

const mutations = {
  SET_BOOKS(state, books) {
    state.books = books
  },
  SET_RECOMMENDED_BOOKS(state, books) {
    state.recommendedBooks = books
  },
  SET_SEARCH_RESULTS(state, books) {
    state.searchResults = books
  }
}

const actions = {
  async getAllBooks({ commit }) {
    const { data } = await getAllBooks()
    commit('SET_BOOKS', data)
    return data
  },
  async getRecommendedBooks({ commit }) {
    const { data } = await getRecommendedBooks()
    commit('SET_RECOMMENDED_BOOKS', data)
    return data
  },
  async searchBooks({ commit }, keyword) {
    const { data } = await searchBooks(keyword)
    commit('SET_SEARCH_RESULTS', data)
    return data
  },
  async borrowBook(_, bookId) {
    const { data } = await borrowBook(bookId)
    return data
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}