// src/api/borrow.js
import request from '@/utils/request'

// 借书
export function borrowBook(bookId) {
  return request({
    url: `/api/borrow/book/${bookId}`,  // 这里保留 /api 前缀，因为您的 vue.config.js 会处理代理
    method: 'post'
  })
}

// 还书
export function returnBook(recordId) {
  return request({
    url: `/api/borrow/return/${recordId}`,
    method: 'post'
  })
}

// 获取当前用户的借阅记录
export function getUserBorrowRecords() {
  return request({
    url: '/api/borrow/user',
    method: 'get'
  })
}

// 获取所有借阅记录(管理员)
export function getAllBorrowRecords() {
  return request({
    url: '/api/borrow/all',
    method: 'get'
  })
}

// 获取逾期记录(管理员)
export function getOverdueRecords() {
  return request({
    url: '/api/borrow/overdue',
    method: 'get'
  })
}