import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
  // 使用相对路径，Nginx 会处理代理
  baseURL: '/api', // 关键修改：添加 /api 前缀
  timeout: 30000,
  withCredentials: true
})

// 开发环境日志函数
const devLog = (message, data) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEV API] ${message}`, data)
  }
}

// 请求拦截器
service.interceptors.request.use(
  config => {
    devLog('发送请求:', `${config.method.toUpperCase()} ${config.baseURL}${config.url}`)
    
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    if (token) {
      config.headers['Authorization'] = token
    }
    
    return config
  },
  error => {
    devLog('请求错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
service.interceptors.response.use(
  response => {
    const res = response.data;
    
    devLog('收到响应:', res);
    
    if (res.code !== undefined) {
      if (res.code === 200) {
        return res.data;
      } else {
        ElMessage({
          message: res.message || '请求失败',
          type: 'error',
          duration: 5000
        })
        
        if (res.code === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          router.push('/login')
        }
        
        return Promise.reject(new Error(res.message || '请求失败'))
      }
    } else {
      return res;
    }
  },
  error => {
    let message = '连接服务器失败'
    
    if (error.message.includes('timeout')) {
      message = '请求超时'
    } else if (error.message.includes('Network Error')) {
      message = '网络错误，无法连接到服务器'
    } else if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '未授权，请重新登录'
          localStorage.removeItem('token')
          localStorage.removeItem('userInfo')
          router.push('/login')
          break
        case 403:
          message = '拒绝访问，请检查权限'
          break
        case 404:
          message = `请求路径不存在: ${error.config.url}`
          break
        case 500:
          message = '服务器内部错误'
          break
        default:
          message = `服务器返回错误(${error.response.status})`
      }
    }
    
    ElMessage({
      message: message,
      type: 'error',
      duration: 5000,
      showClose: true
    })
    return Promise.reject(error)
  }
)

export default service