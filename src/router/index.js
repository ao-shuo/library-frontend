import { createRouter, createWebHistory } from 'vue-router'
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

// 路由守卫
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('token')
  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login' })
  } else if (to.meta.adminOnly && localStorage.getItem('userRole') !== 'admin') {
    next({ name: 'Home' })
  } else {
    next()
  }
})

export default router