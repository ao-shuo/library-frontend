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
    redirect: () => {
      // 根据登录状态动态重定向
      return getToken() ? '/dashboard' : '/login'
    }
  },
  {
    path: '/login',
    component: LoginPage,
    meta: { requiresAuth: false } // 明确标记不需要身份验证
  },
  {
    path: '/dashboard',
    name: 'Home',
    component: Home,
    meta: { requiresAuth: true }
  },
  {
    path: '/book-recommend', // 修改为 /book-recommend 而不是 /recommend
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
  },
  {
    path: '/all-books',
    name: 'AllBooks',
    component: () => import('@/views/AllBooks.vue'),
    meta: {
      requiresAuth: true,
      title: '所有图书'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async (to, from, next) => {
  console.log('路由导航开始:', to.path, '有token:', !!getToken())  // 添加调试信息

  // 1. 处理公开路由
  if (to.matched.some(record => record.meta.requiresAuth === false)) {
    if (to.path === '/login' && getToken()) {
      next('/dashboard')
    } else {
      next()
    }
    return
  }

  // 2. 检查token是否存在
  const hasToken = getToken()
  if (!hasToken) {
    console.log('没有token，重定向到登录页')
    next(`/login?redirect=${to.path}`)
    return
  }

  // 3. 有token但无用户信息时获取用户信息
  if (!store.state.user.userInfo) {
    try {
      console.log('尝试获取用户信息')
      await store.dispatch('user/getUserInfo')
      console.log('获取用户信息成功')
    } catch (error) {
      console.error('获取用户信息失败:', error)
      await store.dispatch('user/logout')
      next(`/login?redirect=${to.path}`)
      return
    }
  }

  // 4. 检查管理员权限
  if (to.meta.adminOnly && store.state.user.userInfo?.role !== 'admin') {
    next('/dashboard')
    return
  }

  console.log('验证通过，继续导航')
  next()
})

export default router