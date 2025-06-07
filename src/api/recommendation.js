import request from '@/utils/request'

// 获取热门借阅图书
export function getTopBorrowedBooks(limit = 10) {
  return request({
    url: '/recommendations/top-books',
    method: 'get',
    params: { limit }
  })
}

// 获取借阅趋势
export function getBorrowingTrends(days = 30) {
  return request({
    url: '/recommendations/trends',
    method: 'get',
    params: { days }
  })
}