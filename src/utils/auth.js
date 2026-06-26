import { getJson, removeItem, setJson } from './storage'

const TOKEN_KEY = 'mock-token'
const USER_KEY = 'mock-user'
const REMEMBER_KEY = 'mock-remember'

export const getToken = () => localStorage.getItem(TOKEN_KEY) || ''
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

export const getUser = () => getJson(USER_KEY, null)
export const setUser = (user) => setJson(USER_KEY, user)
export const clearUser = () => removeItem(USER_KEY)

export const getRemembered = () => getJson(REMEMBER_KEY, null)
export const setRemembered = (value) => setJson(REMEMBER_KEY, value)
export const clearRemembered = () => removeItem(REMEMBER_KEY)

export const saveAuth = ({ token, user }) => {
  setToken(token)
  setUser(user)
}

export const clearAuth = () => {
  clearToken()
  clearUser()
}

export const encodeToken = (payload) => {
  const body = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
  return `mock.${body}.${Date.now()}`
}

export const decodeToken = (token) => {
  const body = token.split('.')[1] || ''
  if (!body) return null
  try {
    return JSON.parse(decodeURIComponent(escape(atob(body))))
  } catch {
    return null
  }
}
