<template>
  <el-button :type="type" :size="size" @click="handleLogout" :icon="icon">
    {{ text || '退出登录' }}
  </el-button>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'LogoutButton',
  props: {
    type: {
      type: String,
      default: 'default'
    },
    size: {
      type: String,
      default: 'default'
    },
    text: {
      type: String,
      default: '退出登录'
    },
    icon: {
      type: String,
      default: 'el-icon-switch-button'
    }
  },
  methods: {
    ...mapActions('user', ['logout']),
    async handleLogout() {
      try {
        await this.logout()
        this.$message.success('退出登录成功')
        this.$router.push('/login')
      } catch (error) {
        this.$message.error('退出失败: ' + error.message)
      }
    }
  }
}
</script>