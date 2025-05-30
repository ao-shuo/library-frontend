<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'

export default {
  name: 'App',
  created() {
    // 应用启动时检查是否有 token，有则尝试获取用户信息
    this.restoreUserSession()
  },
  methods: {
    async restoreUserSession() {
      const token = getToken()
      if (token && !this.$store.state.user.userInfo) {
        try {
          // 静默获取用户信息，恢复会话
          await this.$store.dispatch('user/getUserInfo')
          console.log('用户会话已恢复')
        } catch (error) {
          console.error('会话恢复失败，可能 token 已过期', error)
          // token 无效，清除登录状态
          this.$store.dispatch('user/logout')
        }
      }
    }
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 0px;
}
</style>