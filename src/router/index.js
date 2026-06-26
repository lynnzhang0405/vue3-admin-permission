import { createRouter, createWebHistory } from 'vue-router'
import { loginRoute, notFoundRoute } from './routes'

const router = createRouter({
  history: createWebHistory(),
  routes: [loginRoute, notFoundRoute],
  scrollBehavior: () => ({ top: 0 })
})

export default router
