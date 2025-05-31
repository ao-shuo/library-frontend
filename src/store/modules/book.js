import { 
  getBookList, 
  getRecommendedBooks, 
  searchBooks,
  getAllBooks, // 添加这一行
  getAllBooksWithParams, // 新增导入
  addBook as apiAddBook,
  updateBook as apiUpdateBook,
  deleteBook as apiDeleteBook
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
  },
  ADD_BOOK(state, book) {
    state.books.unshift(book) // 添加到数组开头
  },
  UPDATE_BOOK(state, updatedBook) {
    const index = state.books.findIndex(book => book.id === updatedBook.id)
    if (index !== -1) {
      state.books.splice(index, 1, updatedBook)
    }
  },
  DELETE_BOOK(state, id) {
    state.books = state.books.filter(book => book.id !== id)
  }
}

const actions = {
  async getAllBooks({ commit }, params) {
    try {
      const res = params ? await getAllBooksWithParams(params) : await getAllBooks()
      
      // Handle response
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
  },
  // 添加这个新的 action
  async getBookList({ commit }, params) {
    try {
      // 使用不同的变量名引用导入的 API 函数
      const res = await getBookList(params) // 这里调用的是从 @/api/book 导入的函数
      const books = res && res.list ? res.list : res
      commit('SET_BOOKS', books)
      return res
    } catch (error) {
      console.error('Failed to get book list:', error)
      return []
    }
  },
  
  // 添加图书
  async addBook(_, bookData) {
    try {
      // 创建一个新对象，避免修改原始对象
      const bookToAdd = { ...bookData };
      
      // 处理日期格式 - 确保符合后端期望的格式
      if (bookToAdd.publicationDate) {
        // 如果是日期对象，转换为 YYYY-MM-DD 格式
        if (bookToAdd.publicationDate instanceof Date) {
          const date = bookToAdd.publicationDate;
          bookToAdd.publicationDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        }
      }
      
      // 确保数值字段为数字类型
      if (bookToAdd.stock !== undefined) {
        bookToAdd.stock = Number(bookToAdd.stock);
      }
      
      // 添加调试日志
      console.log('准备添加的图书数据:', bookToAdd);
      
      const response = await apiAddBook(bookToAdd);
      return response;
    } catch (error) {
      console.error('Failed to add book:', error);
      
      // 提供更详细的错误信息
      if (error.response && error.response.data) {
        console.error('服务器返回的错误详情:', error.response.data);
        throw new Error(error.response.data.message || '添加图书失败，请检查输入数据');
      }
      
      throw error;
    }
  },
  
  // 更新图书
  async updateBook(_, bookData) {
    try {
      const response = await apiUpdateBook(bookData.id, bookData)
      return response
    } catch (error) {
      console.error('Failed to update book:', error)
      throw error
    }
  },
  
  // 删除图书
  async deleteBook(_, id) {
    try {
      const response = await apiDeleteBook(id)
      return response
    } catch (error) {
      console.error('Failed to delete book:', error)
      throw error
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}