import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '@/utils/auth'
import store from '@/store'
import LoginPage from '@/views/LoginPage.vue'
import Home from '@/views/DashboardHome.vue'
import BookRecommend from '@/views/BookRecommend.vue'
import BookManagement from '@/views/BookManagement.vue'
import CurrentBorrow from '@/views/CurrentBorrow.vue'
import BorrowRecord from '@/views/BorrowRecord.vue'
// import { getAllBooks, getRecommendedBooks, searchBooks, borrowBook } from '@/api/book'

const routes = [
  {
    path: '/',
    redirect: '/login' // 让根路径自动跳转到登录页
  },
  {
    path: '/login',
    component: LoginPage
  },
  {
    path: '/dashboard',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true }
  },
  {
    path: '/recommend',
    name: 'BookRecommend',
    component: BookRecommend,
    meta: { requiresAuth: true }
  },
  {
    path: '/book-manage',
    name: 'BookManagement',
    component: BookManagement,
    meta: { requiresAuth: true, adminOnly: true }
  },
  {
    path: '/current-borrow',
    name: 'CurrentBorrow',
    component: CurrentBorrow,
    meta: { requiresAuth: true }
  },
  {
    path: '/borrow-record',
    name: 'BorrowRecord',
    component: BorrowRecord,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 改进的路由守卫
router.beforeEach(async (to, from, next) => {
  const hasToken = getToken()
  
  // 如果有 token
  if (hasToken) {
    if (to.path === '/login') {
      // 已登录用户访问登录页，重定向到首页
      next({ path: '/dashboard' })
    } else {
      // 确保有用户信息
      if (!store.state.user.userInfo) {
        try {
          // 获取用户信息
          await store.dispatch('user/getUserInfo')
          // 继续路由
          if (to.meta.adminOnly && store.state.user.userInfo.role !== 'admin') {
            next({ name: 'Home' })
          } else {
            next()
          }
        } catch (error) {
          // token 失效，清除登录状态并重定向到登录页
          await store.dispatch('user/logout')
          next({ path: '/login', query: { redirect: to.fullPath } })
        }
      } else {
        // 已有用户信息，检查权限
        if (to.meta.adminOnly && store.state.user.userInfo.role !== 'admin') {
          next({ name: 'Home' })
        } else {
          next()
        }
      }
    }
  } else {
    // 没有 token
    if (to.meta.requiresAuth) {
      // 记录要访问的页面，登录后可以直接跳转
      next({ path: '/login', query: { redirect: to.fullPath } })
    } else {
      // 不需要登录的页面直接访问
      next()
    }
  }
})

export default router