// src/api/book.js
import request from '@/utils/request'

// 获取图书列表
export function getBookList(params) {
  return request({
    url: '/api/book/list',
    method: 'get',
    params
  })
}

// 获取推荐图书
export function getRecommendedBooks() {
  return request({
    url: '/api/book/recommended',
    method: 'get'
  })
}

// 获取图书详情
export function getBookDetail(id) {
  return request({
    url: `/api/book/${id}`,
    method: 'get'
  })
}

// 搜索图书
export function searchBooks(keyword) {
  return request({
    url: '/api/book/search',
    method: 'get',
    params: { keyword }
  })
}

// 添加图书
export function addBook(data) {
  return request({
    url: '/api/book',
    method: 'post',
    data
  })
}

// 更新图书
export function updateBook(id, data) {
  return request({
    url: `/api/book/${id}`,
    method: 'put',
    data
  })
}

// 删除图书
export function deleteBook(id) {
  return request({
    url: `/api/book/${id}`,
    method: 'delete'
  })
  
}
// 获取所有图书（不分页）
export function getAllBooks() {
  return request({
    url: '/api/book/allbooks',
    method: 'get'
  })
}