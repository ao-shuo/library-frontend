// src/api/borrow.js
import request from '@/utils/request'

// 借书
export function borrowBook(bookId) {
  return request({
    url: `/borrow/book/${bookId}`,
    method: 'post'
  })
}

// 还书
export function returnBook(recordId) {
  return request({
    url: `/borrow/return/${recordId}`,
    method: 'post'
  })
}

// 获取当前用户的借阅记录
export function getUserBorrowRecords() {
  return request({
    url: '/borrow/user',
    method: 'get'
  })
}

// 获取所有借阅记录(管理员)
export function getAllBorrowRecords() {
  return request({
    url: '/borrow/all',
    method: 'get'
  })
}

// 获取逾期记录(管理员)
export function getOverdueRecords() {
  return request({
    url: '/borrow/overdue',
    method: 'get'
  })
}

// 获取用户逾期图书
export function getOverdueBooks() {
  return request({
    url: '/borrow/overdue',
    method: 'get'
  })
}