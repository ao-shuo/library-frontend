/* eslint-disable */
// src/api/book.js
import request from '@/utils/request'

// 获取所有图书（用于"所有图书"页面）
export function getAllBooks() {
  return request({
    url: '/api/book/allbooks',
    method: 'get'
  })
}

// 获取所有图书（支持分页和筛选）
export function getAllBooksWithParams(params) {
  return request({
    url: '/api/book/allbooks',
    method: 'get',
    params
  })
}

// 获取图书列表（用于分页、筛选等）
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
    headers: {
      'Content-Type': 'application/json'
    },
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

// 新增处理函数：用于处理添加图书时的日期格式问题
export async function handleAddBook(bookData) {
  try {
    const bookToAdd = { ...bookData };
    
    // 处理日期格式问题
    if (bookToAdd.publicationDate) {
      // 检测无效日期格式并移除
      if (typeof bookToAdd.publicationDate === 'string' && 
          (bookToAdd.publicationDate.includes('yyyy') || 
           !bookToAdd.publicationDate.match(/^\d{4}-\d{2}-\d{2}$/))) {
        bookToAdd.publicationDate = null;
      }
      else if (bookToAdd.publicationDate instanceof Date) {
        // 转换日期对象为字符串
        const date = bookToAdd.publicationDate;
        bookToAdd.publicationDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }
    }
    
    // 其他处理...
    
    console.log('准备添加的图书数据:', bookToAdd);
    
    const response = await addBook(bookToAdd);
    return response;
  } catch (error) {
    // 错误处理...
    throw error;
  }
}

// 示例：其他 API 函数
export function someApiFunction(data) {
  try {
    return request({
      url: '/api/book',
      method: 'post',
      data
    });
  } catch (error) {
    console.error('API调用失败:', error);
    // 转换错误或添加额外信息
    throw new Error(`添加图书失败: ${error.message}`);
  }
}