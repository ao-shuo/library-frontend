// src/store/modules/dashboard.js
import { getDashboardStats } from '@/api/dashboard'

const state = {
  stats: {}
}

const mutations = {
  SET_STATS(state, stats) {
    state.stats = stats
  }
}

const actions = {
  async getStats({ commit }) {
    try {
      const response = await getDashboardStats();
      console.log('Dashboard API response:', response);
      
      // 检查响应结构
      if (!response) {
        console.error('Dashboard API returned empty response');
        return {};
      }
      
      // 统一返回格式
      let statsData = response.data || response;
      
      commit('SET_STATS', statsData);
      return statsData;
    } catch (error) {
      console.error('获取仪表盘统计数据失败:', error);
      return {};  // 返回空对象而不是undefined
    }
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}