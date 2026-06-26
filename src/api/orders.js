import http from './http'

export const getOrdersApi = (params) => http.get('/orders', { params })
export const updateOrderApi = (id, data) => http.put(`/orders/${id}`, data)
