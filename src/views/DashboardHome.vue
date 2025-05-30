<template>
  <div class="home-container">
    <el-container>
      <el-aside width="200px">
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical-demo"
          @open="handleOpen"
          @close="handleClose"
          router
        >
          <el-sub-menu index="1">
            <template #title>
              <i class="el-icon-menu"></i>
              <span>图书管理</span>
            </template>
            <el-menu-item index="/recommend">
              <i class="el-icon-s-promotion"></i>
              <span>新书推荐</span>
            </el-menu-item>
            <el-menu-item index="/book-manage" v-if="isAdmin">
              <i class="el-icon-s-order"></i>
              <span>图书管理</span>
            </el-menu-item>
          </el-sub-menu>
          <el-sub-menu index="2">
            <template #title>
              <i class="el-icon-s-cooperation"></i>
              <span>借阅管理</span>
            </template>
            <el-menu-item index="/current-borrow">
              <i class="el-icon-s-claim"></i>
              <span>当前借阅</span>
            </el-menu-item>
            <el-menu-item index="/borrow-record">
              <i class="el-icon-document"></i>
              <span>借阅记录</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-aside>
      <el-container>
        <el-header>
          <div class="header-content">
            <div class="logo">云借阅图书管理系统</div>
            <div class="user-info">
              <span>{{ userInfo.username || '游客' }}</span>
              <el-dropdown @command="handleCommand">
                <span class="el-dropdown-link">
                  <i class="el-icon-setting"></i>
                  <i class="el-icon-caret-bottom"></i>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item command="profile">个人信息</el-dropdown-item>
                    <el-dropdown-item command="changePwd">修改密码</el-dropdown-item>
                    <el-dropdown-item command="logout">退出登录</el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { mapState } from 'vuex'

export default {
  name: 'DashboardHomePage',
  computed: {
    ...mapState('user', ['userInfo']),
    activeMenu() {
      return this.$route.path
    },
    isAdmin() {
      return this.userInfo.role === 'admin'
    }
  },
  methods: {
    handleOpen(key, keyPath) {
      console.log(key, keyPath)
    },
    handleClose(key, keyPath) {
      console.log(key, keyPath)
    },
    handleCommand(command) {
      if (command === 'logout') {
        this.$store.dispatch('user/logout').then(() => {
          this.$router.push({ name: 'Login' })
        })
      } else if (command === 'profile') {
        this.$message.info('个人信息页面开发中')
      } else if (command === 'changePwd') {
        this.$message.info('修改密码页面开发中')
      }
    }
  }
}
</script>

<style scoped>
.home-container {
  height: 100vh;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
  padding: 0 20px;
}

.logo {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
}

.user-info {
  display: flex;
  align-items: center;
}

.user-info span {
  margin-right: 10px;
}
</style>