import http from './http'

export const getNoticesApi = (params) => http.get('/notices', { params })
export const createNoticeApi = (data) => http.post('/notices', data)
export const updateNoticeApi = (id, data) => http.put(`/notices/${id}`, data)
export const deleteNoticeApi = (id) => http.delete(`/notices/${id}`)
