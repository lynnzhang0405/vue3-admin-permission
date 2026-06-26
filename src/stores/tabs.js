import { defineStore } from 'pinia'

const dashboardTab = {
  path: '/dashboard',
  title: '首页',
  name: 'Dashboard',
  keepAlive: true
}

export const useTabsStore = defineStore('tabs', {
  state: () => ({
    tabs: [dashboardTab],
    activePath: '/dashboard',
    refreshVersion: {}
  }),
  actions: {
    addTab(route) {
      if (!route || !route.meta?.title) return
      const tab = {
        path: route.path,
        title: route.meta.title,
        name: route.name,
        keepAlive: route.meta.keepAlive !== false
      }
      if (!this.tabs.some((item) => item.path === tab.path)) this.tabs.push(tab)
      this.activePath = tab.path
    },
    removeTab(path) {
      if (path === '/dashboard') return '/dashboard'
      const index = this.tabs.findIndex((item) => item.path === path)
      if (index !== -1) this.tabs.splice(index, 1)
      const next = this.tabs[this.tabs.length - 1] || dashboardTab
      this.activePath = next.path
      return next.path
    },
    closeOtherTabs(path) {
      const current = this.tabs.find((item) => item.path === path) || dashboardTab
      this.tabs = [dashboardTab, ...(current.path === '/dashboard' ? [] : [current])]
      this.activePath = current.path
    },
    closeAllTabs() {
      this.tabs = [dashboardTab]
      this.activePath = '/dashboard'
    },
    refresh(path) {
      this.refreshVersion[path] = (this.refreshVersion[path] || 0) + 1
    }
  }
})
