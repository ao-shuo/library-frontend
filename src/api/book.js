// src/api/book.js
import request from '@/utils/request'

// 获取图书列表
export function getBookList(params) {
  return request({
    url: '/api/book/list',  // 添加 /api 前缀
    method: 'get',
    params
  })
}

// 获取推荐图书
export function getRecommendedBooks() {
  return request({
    url: '/api/book/recommended',  // 添加 /api 前缀
    method: 'get'
  })
}

// 获取图书详情
export function getBookDetail(id) {
  return request({
    url: `/api/book/${id}`,  // 添加 /api 前缀
    method: 'get'
  })
}

// 搜索图书
export function searchBooks(keyword) {
  return request({
    url: '/api/book/search',  // 添加 /api 前缀
    method: 'get',
    params: { keyword }
  })
}

// 添加图书
export function addBook(data) {
  return request({
    url: '/api/book',  // 添加 /api 前缀
    method: 'post',
    data
  })
}

// 更新图书
export function updateBook(id, data) {
  return request({
    url: `/api/book/${id}`,  // 添加 /api 前缀
    method: 'put',
    data
  })
}

// 删除图书
export function deleteBook(id) {
  return request({
    url: `/api/book/${id}`,  // 添加 /api 前缀
    method: 'delete'
  })
}