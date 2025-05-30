// src/utils/auth.js
export function getToken() {
  return localStorage.getItem('token')  // 改为与 store 一致的键名
}

export function setToken(token) {
  return localStorage.setItem('token', token)
}

export function removeToken() {
  localStorage.removeItem('token')
  localStorage.removeItem('library_token')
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