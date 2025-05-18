// src/utils/auth.js
export function getToken() {
  return localStorage.getItem('library_token')
}

export function setToken(token) {
  return localStorage.setItem('library_token', token)
}

export function removeToken() {
  return localStorage.removeItem('library_token')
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