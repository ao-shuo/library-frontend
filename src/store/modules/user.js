import { login, getUserInfo } from '@/api/user' // 删除未使用的logout

const state = {
  userInfo: JSON.parse(localStorage.getItem('userInfo')) || {},
  token: localStorage.getItem('token') || ''
}

const mutations = {
  SET_USER_INFO: (state, userInfo) => {
    state.userInfo = userInfo
    localStorage.setItem('userInfo', JSON.stringify(userInfo))
  },
  SET_TOKEN: (state, token) => {
    state.token = token
    localStorage.setItem('token', token)
  },
  CLEAR_USER: (state) => {
    state.userInfo = {}
    state.token = ''
    localStorage.removeItem('userInfo')
    localStorage.removeItem('token')
  }
}

const actions = {
  // 登录
  async login({ commit }, userInfo) {
    const { username, password } = userInfo
    const result = await login({ username: username.trim(), password })
    commit('SET_TOKEN', result.token)
    return result
  },
  
  // 获取用户信息
  async getUserInfo({ commit }) { // 删除未使用的state参数
    const result = await getUserInfo()
    commit('SET_USER_INFO', result)
    return result
  },
  
  // 退出登录
  logout({ commit }) {
    return new Promise((resolve) => {
      commit('CLEAR_USER')
      resolve()
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}