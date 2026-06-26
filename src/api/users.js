import http from './http'

export const getUsersApi = (params) => http.get('/users', { params })
export const createUserApi = (data) => http.post('/users', data)
export const updateUserApi = (id, data) => http.put(`/users/${id}`, data)
export const deleteUserApi = (id) => http.delete(`/users/${id}`)
export const batchDeleteUsersApi = (ids) => http.post('/users/batch-delete', { ids })
export const updateUserStatusApi = (id, status) => http.patch(`/users/${id}/status`, { status })
