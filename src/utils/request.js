import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 创建axios实例
const service = axios.create({
  // 不要设置完整URL，使用相对路径让代理正常工作
  // baseURL: 'http://localhost:8080', <-- 删除这行
  baseURL: '', // 使用空字符串或相对路径
  timeout: 30000,
  withCredentials: true
})
// 开发环境日志函数
const devLog = (message, data) => {
  console.log(`[DEV API] ${message}`, data)
}

// 请求拦截器
service.interceptors.request.use(
  config => {
    // 本地调试时打印请求信息
    devLog('发送请求:', `${config.method.toUpperCase()} ${config.url}`)
    
    // 从localStorage获取token
    const token = localStorage.getItem('token')
    if (token) {
      // 根据后端要求设置token格式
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
    
    // 记录响应
    console.log(`[DEV API] 收到响应:`, res);
    
    // 处理不同的响应格式
    if (res.code !== undefined) {
      // 标准响应格式 {code, message, data}
      if (res.code === 200) {
        return res.data;  // 只返回data部分
      } else {
        ElMessage({
          message: res.message || '请求失败',
          type: 'error',
          duration: 5000 // 增加显示时间，便于阅读错误信息
        })
        
        // 401: 未登录或token过期
        if (res.code === 401) {
          localStorage.removeItem('token')  // 使用 'token' 而不是 'library_token'
          localStorage.removeItem('userInfo')
          router.push('/login')
        }
        
        return Promise.reject(new Error(res.message || '请求失败'))
      }
    } else {
      // 直接返回整个响应
      return res;
    }
  },
  error => {
    // 详细记录错误信息
    devLog('请求异常:', error)
    
    // 提取更具体的错误信息
    let message = '连接服务器失败，请检查后端是否正常运行'
    
    if (error.message.includes('timeout')) {
      message = '请求超时，请检查网络或后端服务状态'
    } else if (error.message.includes('Network Error')) {
      message = '网络错误，无法连接到服务器。请确认后端服务运行在 http://localhost:8080'
    } else if (error.response) {
      switch (error.response.status) {
        case 401:
          message = '未授权，请重新登录'
          localStorage.removeItem('library_token')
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
          message = '服务器内部错误，请查看后端日志'
          break
        default:
          message = `服务器返回错误(${error.response.status}): ${error.response.data.message || '未知错误'}`
      }
    }
    
    ElMessage({
      message: message,
      type: 'error',
      duration: 5000,
      showClose: true // 允许手动关闭错误消息
    })
    return Promise.reject(error)
  }
)

// 添加测试连接方法，可用于启动时验证API是否可访问
service.testConnection = async () => {
  try {
    await service.get('/api/health') // 假设后端有健康检查接口
    console.log('✅ 成功连接到后端API')
    return true
  } catch (error) {
    console.error('❌ 无法连接到后端API，请确保服务器运行在 http://localhost:8080')
    return false
  }
}

export default service