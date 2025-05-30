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
      // 在登录页不尝试恢复会话
      if (this.$route.path === '/login') {
        return
      }
      
      const token = getToken()
      if (token && !this.$store.state.user.userInfo) {
        try {
          await this.$store.dispatch('user/getUserInfo')
          console.log('用户会话已恢复')
        } catch (error) {
          console.error('会话恢复失败，可能 token 已过期', error)
          // 清除无效token
          this.$store.dispatch('user/logout')
          // 重定向到登录页
          this.$router.push('/login')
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