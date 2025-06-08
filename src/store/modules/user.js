import { login, register, getUserInfo, logout, getAllUsers } from '@/api/user'
import { setToken, getToken, removeToken, setUserInfo, getUserInfo as getStoredUserInfo, removeUserInfo } from '@/utils/auth'

const state = {
  token: getToken(),  // 使用 auth.js 中的方法获取 token
  userInfo: getStoredUserInfo(), // 初始化时从 localStorage 获取用户信息
  hasOverdueBooks: false, // 新增状态，表示用户是否有逾期书籍
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
    setToken(token)  // 使用 auth.js 中的方法设置 token
  },
  SET_USER_INFO(state, userInfo) {
    state.userInfo = userInfo
    setUserInfo(userInfo)  // 保存完整的用户信息
    if (userInfo && userInfo.role) {
      localStorage.setItem('userRole', userInfo.role)  // 为了兼容，仍保留这一行
    }
  },
  CLEAR_USER(state) {
    state.token = null
    state.userInfo = null
    removeToken()
    removeUserInfo()
    localStorage.removeItem('userRole')
  },
  SET_OVERDUE_STATUS(state, status) {
    state.hasOverdueBooks = status
  }
}

const actions = {
  async login({ commit, dispatch }, userInfo) {
    try {
      const { username, password } = userInfo
      const result = await login({ username: username.trim(), password })
      
      // 确保 result 中有 token
      if (!result || !result.token) {
        throw new Error('登录返回的数据中没有token')
      }
      
      // 存储 token
      commit('SET_TOKEN', result.token)
      
      // 登录后获取用户信息
      await dispatch('getUserInfo')
      
      return result
    } catch (error) {
      console.error('登录失败:', error)
      throw error
    }
  },
  
  // 修改注册方法，添加 name 参数
  async register(_, userInfo) {
    const { username, password, name, email } = userInfo
    return await register({ 
      username: username.trim(), 
      password,
      name: name.trim(),  // 添加 name 字段
      email: email.trim()
    })
  },
  
  async getUserInfo({ commit }) {
    const result = await getUserInfo()
    commit('SET_USER_INFO', result)
    return result
  },
  
  async logout({ commit }) {
    try {
      // 调用后端退出接口
      await logout();
      // 清除所有前端状态
      commit('CLEAR_USER');
      return true;
    } catch (error) {
      console.error('退出登录时发生错误:', error);
      // 即使API调用失败，也清除本地存储
      commit('CLEAR_USER');
      return false;
    }
  },
  
  // 添加获取所有用户的方法
  async getAllUsers() {
    try {
      const result = await getAllUsers()
      return result
    } catch (error) {
      console.error('获取所有用户失败:', error)
      return []
    }
  }
}

// 确保getters中包含此状态
const getters = {
  // 现有getters...
  hasOverdueBooks: state => state.hasOverdueBooks
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}