import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'
import { mainRoute } from './routes'

let routesMounted = false

export const setupPermission = (router, pinia) => {
  router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore(pinia)
    const tabsStore = useTabsStore(pinia)

    if (to.path === '/login') {
      if (userStore.isLoggedIn) return next('/dashboard')
      return next()
    }

    if (!userStore.isLoggedIn) return next('/login')

    if (!userStore.user) {
      try {
        await userStore.restore()
      } catch {
        userStore.logout()
        return next('/login')
      }
    }

    if (!routesMounted) {
      router.addRoute(mainRoute)
      routesMounted = true
      return next({ ...to, replace: true })
    }

    const role = userStore.role
    const allowed = to.meta?.roles ? to.meta.roles.includes(role) : true
    if (!allowed) return next('/dashboard')

    tabsStore.addTab(to)
    next()
  })

  router.afterEach((to) => {
    const tabsStore = useTabsStore(pinia)
    if (to.meta?.title) tabsStore.addTab(to)
  })
}
