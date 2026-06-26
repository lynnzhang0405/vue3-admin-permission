import Layout from '@/layouts/MainLayout.vue'

export const loginRoute = {
  path: '/login',
  name: 'Login',
  component: () => import('@/views/login/index.vue'),
  meta: { title: '登录', public: true }
}

export const notFoundRoute = {
  path: '/:pathMatch(.*)*',
  name: 'NotFound',
  component: () => import('@/views/exception/404.vue'),
  meta: { public: true }
}

export const mainRoute = {
  path: '/',
  component: Layout,
  redirect: '/dashboard',
  children: [
    { path: 'dashboard', name: 'Dashboard', component: () => import('@/views/dashboard/index.vue'), meta: { title: '首页', icon: 'HomeFilled', keepAlive: true, roles: ['super_admin', 'user', 'guest'] } },
    { path: 'users', name: 'Users', component: () => import('@/views/users/index.vue'), meta: { title: '用户管理', icon: 'UserFilled', keepAlive: true, roles: ['super_admin', 'user'] } },
    { path: 'products', name: 'Products', component: () => import('@/views/products/index.vue'), meta: { title: '商品管理', icon: 'GoodsFilled', keepAlive: true, roles: ['super_admin', 'user'] } },
    { path: 'orders', name: 'Orders', component: () => import('@/views/orders/index.vue'), meta: { title: '订单管理', icon: 'List', keepAlive: true, roles: ['super_admin', 'user'] } },
    { path: 'notices', name: 'Notices', component: () => import('@/views/notices/index.vue'), meta: { title: '公告管理', icon: 'BellFilled', keepAlive: true, roles: ['super_admin', 'user', 'guest'] } }
  ]
}

export const routeMap = mainRoute.children
