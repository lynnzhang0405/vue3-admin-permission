import http from './http'

export const getProductsApi = (params) => http.get('/products', { params })
export const createProductApi = (data) => http.post('/products', data)
export const updateProductApi = (id, data) => http.put(`/products/${id}`, data)
export const deleteProductApi = (id) => http.delete(`/products/${id}`)
export const batchDeleteProductsApi = (ids) => http.post('/products/batch-delete', { ids })
