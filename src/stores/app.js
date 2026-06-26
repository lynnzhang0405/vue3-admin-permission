import { defineStore } from 'pinia'
import { getJson, setJson } from '@/utils/storage'

const THEME_KEY = 'app-theme'

export const useAppStore = defineStore('app', {
  state: () => ({
    theme: getJson(THEME_KEY, 'light'),
    sidebarCollapsed: false
  }),
  actions: {
    applyTheme(theme) {
      this.theme = theme
      document.documentElement.classList.toggle('dark', theme === 'dark')
      setJson(THEME_KEY, theme)
    },
    toggleTheme() {
      this.applyTheme(this.theme === 'light' ? 'dark' : 'light')
    },
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    }
  }
})
