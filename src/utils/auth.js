// src/utils/auth.js
export function getToken() {
  return localStorage.getItem('token')  // 使用统一的键名 'token'
}

export function setToken(token) {
  return localStorage.setItem('token', token)
}

export function removeToken() {
  localStorage.removeItem('token')  // 只移除 'token'，不再使用 'library_token'
  localStorage.removeItem('userRole')
  // 清除可能存在的会话Cookie
  document.cookie.split(";").forEach(function(c) {
    document.cookie = c.replace(/^ +/, "").replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
  });
}

export function setUserInfo(userInfo) {
  localStorage.setItem('userInfo', JSON.stringify(userInfo))
}

export function getUserInfo() {
  const userInfo = localStorage.getItem('userInfo')
  return userInfo ? JSON.parse(userInfo) : null
}

export function removeUserInfo() {
  localStorage.removeItem('userInfo')
}