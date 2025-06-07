// src/store/index.js
import { createStore } from 'vuex'
import user from './modules/user'
import book from './modules/book'
import borrow from './modules/borrow'
import dashboard from './modules/dashboard' // 添加 dashboard 模块

export default createStore({
  state: {
    isLoading: false,
    errorMessage: ''
  },
  mutations: {
    SET_LOADING(state, status) {
      state.isLoading = status
    },
    SET_ERROR(state, message) {
      state.errorMessage = message
    }
  },
  actions: {
    startLoading({ commit }) {
      commit('SET_LOADING', true)
    },
    stopLoading({ commit }) {
      commit('SET_LOADING', false)
    },
    setError({ commit }, message) {
      commit('SET_ERROR', message)
    },
    clearError({ commit }) {
      commit('SET_ERROR', '')
    }
  },
  modules: { user, book, borrow, dashboard } // 添加 dashboard 模块
})