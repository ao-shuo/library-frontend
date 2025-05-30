import { 
  getBookList, 
  getRecommendedBooks, 
  searchBooks,
  getAllBooks // 添加这一行
} from '@/api/book'
import { borrowBook as apiBorrowBook } from '@/api/borrow'
// import request from '@/utils/request' // 确保正确引入request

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
  async getAllBooks({ commit }, params) {
    try {
      const res = await getBookList(params)
      // Handle both array response and object with list property
      const books = res && res.list ? res.list : res
      commit('SET_BOOKS', books)
      return res
    } catch (error) {
      console.error('Failed to get books:', error)
      return []
    }
  },
  async getRecommendedBooks({ commit }) {
    try {
      const res = await getRecommendedBooks()
      commit('SET_RECOMMENDED_BOOKS', res)
      return res
    } catch (error) {
      console.error('Failed to get recommended books:', error)
      return []
    }
  },
  async searchBooks({ commit }, params) {
    try {
      const res = await searchBooks(params.keyword)
      commit('SET_SEARCH_RESULTS', res)
      return res
    } catch (error) {
      console.error('Failed to search books:', error)
      return []
    }
  },
  async borrowBook(_, bookId) {
    return await apiBorrowBook(bookId)
  },
  // 修改 getAllBooksData action
  getAllBooksData: async () => {
    try {
      // 使用 api/book.js 中定义的函数
      const response = await getAllBooks();
      return response;
    } catch (error) {
      console.error('获取所有图书数据失败:', error);
      return [];
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}