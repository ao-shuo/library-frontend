// src/utils/auth.js
export function getToken() {
  return localStorage.getItem('token')  // 改为与 store 一致的键名
}

export function setToken(token) {
  return localStorage.setItem('token', token)
}

export function removeToken() {
  return localStorage.removeItem('token')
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