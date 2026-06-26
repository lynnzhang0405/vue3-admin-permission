import { defineStore } from 'pinia'
import { clearAuth, clearRemembered, getRemembered, getToken, getUser, saveAuth, setRemembered } from '@/utils/auth'
import { loginApi, meApi } from '@/api/auth'
import router from '@/router'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    user: getUser(),
    remembered: getRemembered()
  }),
  getters: {
    role: (state) => state.user?.role || 'guest',
    isLoggedIn: (state) => !!state.token
  },
  actions: {
    hydrate() {
      this.token = getToken()
      this.user = getUser()
      this.remembered = getRemembered()
    },
    async restore() {
      if (!this.token) return null
      const data = await meApi()
      this.token = data.token
      this.user = data.user
      saveAuth(data)
      return data.user
    },
    async login(form) {
      const data = await loginApi(form)
      this.token = data.token
      this.user = data.user
      saveAuth(data)
      if (form.remember) {
        setRemembered({ username: form.username, password: form.password })
      } else {
        clearRemembered()
      }
      return data.user
    },
    logout() {
      clearAuth()
      this.token = ''
      this.user = null
      this.remembered = null
      clearRemembered()
      router.replace('/login')
    }
  }
})
