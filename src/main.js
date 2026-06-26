import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import { ElMessage } from 'element-plus'
import App from './App.vue'
import router from './router'
import { setupPermission } from './router/permission'
import { useAppStore } from './stores/app'
import { useUserStore } from './stores/user'
import './styles/global.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(ElementPlus)

const appStore = useAppStore(pinia)
const userStore = useUserStore(pinia)

setupPermission(router, pinia)
appStore.applyTheme(appStore.theme)
userStore.hydrate()

app.config.errorHandler = (error) => {
  console.error(error)
  ElMessage.error('页面运行异常')
}

window.addEventListener('error', (event) => {
  console.error(event.error || event.message)
})

window.addEventListener('unhandledrejection', (event) => {
  console.error(event.reason)
})

app.mount('#app')
