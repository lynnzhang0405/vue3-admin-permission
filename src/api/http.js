import axios from 'axios'
import { ElLoading, ElMessage } from 'element-plus'
import { getToken } from '@/utils/auth'
import { handleMockRequest } from '@/mock/server'

let loadingInstance = null
let loadingCount = 0

const startLoading = () => {
  if (loadingCount === 0) {
    loadingInstance = ElLoading.service({
      lock: true,
      text: '加载中...',
      background: 'rgba(0, 0, 0, 0.12)'
    })
  }
  loadingCount += 1
}

const stopLoading = () => {
  loadingCount = Math.max(0, loadingCount - 1)
  if (loadingCount === 0 && loadingInstance) {
    loadingInstance.close()
    loadingInstance = null
  }
}

const http = axios.create({
  timeout: 10000,
  adapter: (config) => handleMockRequest(config)
})

http.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) config.headers.Authorization = `Bearer ${token}`
    startLoading()
    return config
  },
  (error) => {
    stopLoading()
    return Promise.reject(error)
  }
)

http.interceptors.response.use(
  (response) => {
    stopLoading()
    const body = response.data
    if (!body || body.code !== 0) {
      const message = body?.message || '请求失败'
      ElMessage.error(message)
      return Promise.reject(new Error(message))
    }
    return body.data
  },
  (error) => {
    stopLoading()
    ElMessage.error(error?.message || '网络异常')
    return Promise.reject(error)
  }
)

export default http
