import { decodeToken, encodeToken } from '@/utils/auth'
import { clone, readDb, writeDb } from './db'

const wait = (ms = 160) => new Promise((resolve) => setTimeout(resolve, ms))
const ok = (data, message = 'success') => ({ code: 0, data, message })
const fail = (message) => ({ code: 1, data: null, message })

const parseData = (value) => {
  if (!value) return {}
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return {}
    }
  }
  return value
}

const getBody = (config) => parseData(config.data)
const getQuery = (config) => config.params || {}

const paginate = (list, page = 1, pageSize = 10) => {
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total: list.length, page, pageSize }
}

const sanitizeUser = (item) => {
  const { password, ...rest } = item
  return rest
}

const nextId = (list) => (list.length ? Math.max(...list.map((item) => item.id)) + 1 : 1)

const createStats = (db) => {
  const revenue = db.orders.reduce((sum, item) => sum + Number(item.amount || 0), 0)
  const monthLabels = ['1月', '2月', '3月', '4月', '5月', '6月']
  const categoryCounts = db.products.reduce(
    (acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + 1
      return acc
    },
    { 软件: 0, 硬件: 0, 服务: 0 }
  )
  return {
    cards: {
      userTotal: db.users.length,
      orderTotal: db.orders.length,
      productTotal: db.products.length,
      revenueTotal: revenue
    },
    charts: {
      revenue: { labels: monthLabels, series: [92, 118, 135, 124, 168, 201] },
      orders: { labels: monthLabels, series: [36, 42, 48, 55, 61, 74] },
      products: Object.entries(categoryCounts).map(([name, value]) => ({ name, value }))
    }
  }
}

const handleLogin = (body) => {
  const db = readDb()
  const user = db.users.find((item) => item.username === body.username && item.password === body.password)
  if (!user) return fail('账号或密码错误')
  const payload = { userId: user.id, role: user.role, name: user.name }
  return ok({ token: encodeToken(payload), user: sanitizeUser(user) })
}

const handleMe = (config) => {
  const auth = config.headers?.Authorization || config.headers?.authorization || ''
  const token = auth.replace(/^Bearer\s+/i, '')
  const payload = decodeToken(token)
  if (!payload) return fail('登录信息失效')
  const db = readDb()
  const user = db.users.find((item) => item.id === payload.userId)
  if (!user) return fail('用户不存在')
  return ok({ token, user: sanitizeUser(user) })
}

const listUsers = (query) => {
  const db = readDb()
  const keyword = (query.keyword || '').trim().toLowerCase()
  const status = query.status || ''
  const role = query.role || ''
  let rows = db.users.map(sanitizeUser)
  if (keyword) {
    rows = rows.filter((item) => [item.name, item.username, item.phone, item.email, item.dept].some((field) => String(field).toLowerCase().includes(keyword)))
  }
  if (status) rows = rows.filter((item) => item.status === status)
  if (role) rows = rows.filter((item) => item.role === role)
  rows.sort((a, b) => b.id - a.id)
  return ok(paginate(rows, Number(query.page || 1), Number(query.pageSize || 10)))
}

const saveUser = (body) => {
  const db = readDb()
  if (body.id) {
    const index = db.users.findIndex((item) => item.id === body.id)
    if (index === -1) return fail('用户不存在')
    const current = db.users[index]
    db.users[index] = { ...current, ...body, password: body.password || current.password, createTime: current.createTime }
    writeDb(db)
    return ok(sanitizeUser(db.users[index]), '更新成功')
  }
  const item = {
    id: nextId(db.users),
    name: body.name,
    username: body.username,
    password: body.password || '123456',
    role: body.role,
    phone: body.phone,
    email: body.email,
    dept: body.dept || '未分配',
    status: body.status || 'enabled',
    createTime: Date.now()
  }
  db.users.unshift(item)
  writeDb(db)
  return ok(sanitizeUser(item), '新增成功')
}

const deleteUsers = (body) => {
  const db = readDb()
  const ids = body.ids || [body.id]
  db.users = db.users.filter((item) => !ids.includes(item.id))
  writeDb(db)
  return ok(true, '删除成功')
}

const toggleUserStatus = (body) => {
  const db = readDb()
  const item = db.users.find((item) => item.id === body.id)
  if (!item) return fail('用户不存在')
  item.status = body.status
  writeDb(db)
  return ok(sanitizeUser(item), '状态已更新')
}

const listProducts = (query) => {
  const db = readDb()
  const keyword = (query.keyword || '').trim().toLowerCase()
  const category = query.category || ''
  let rows = clone(db.products)
  if (keyword) rows = rows.filter((item) => [item.name, item.desc].some((field) => String(field).toLowerCase().includes(keyword)))
  if (category) rows = rows.filter((item) => item.category === category)
  rows.sort((a, b) => b.id - a.id)
  return ok(paginate(rows, Number(query.page || 1), Number(query.pageSize || 10)))
}

const saveProduct = (body) => {
  const db = readDb()
  if (body.id) {
    const index = db.products.findIndex((item) => item.id === body.id)
    if (index === -1) return fail('商品不存在')
    db.products[index] = { ...db.products[index], ...body }
    writeDb(db)
    return ok(db.products[index], '更新成功')
  }
  const item = { id: nextId(db.products), createTime: Date.now(), ...body }
  db.products.unshift(item)
  writeDb(db)
  return ok(item, '新增成功')
}

const deleteProducts = (body) => {
  const db = readDb()
  const ids = body.ids || [body.id]
  db.products = db.products.filter((item) => !ids.includes(item.id))
  writeDb(db)
  return ok(true, '删除成功')
}

const listOrders = (query) => {
  const db = readDb()
  const keyword = (query.keyword || '').trim().toLowerCase()
  const status = query.status || ''
  let rows = clone(db.orders)
  if (keyword) rows = rows.filter((item) => [item.orderNo, item.userName, item.productName, item.address].some((field) => String(field).toLowerCase().includes(keyword)))
  if (status) rows = rows.filter((item) => item.status === status)
  rows.sort((a, b) => b.id - a.id)
  return ok(paginate(rows, Number(query.page || 1), Number(query.pageSize || 10)))
}

const saveOrder = (body) => {
  const db = readDb()
  if (!body.id) return fail('订单缺少ID')
  const index = db.orders.findIndex((item) => item.id === body.id)
  if (index === -1) return fail('订单不存在')
  db.orders[index] = { ...db.orders[index], ...body }
  writeDb(db)
  return ok(db.orders[index], '更新成功')
}

const listNotices = (query) => {
  const db = readDb()
  const keyword = (query.keyword || '').trim().toLowerCase()
  let rows = clone(db.notices)
  if (keyword) rows = rows.filter((item) => [item.title, item.content, item.author].some((field) => String(field).toLowerCase().includes(keyword)))
  rows.sort((a, b) => Number(b.top) - Number(a.top) || b.id - a.id)
  return ok(paginate(rows, Number(query.page || 1), Number(query.pageSize || 10)))
}

const saveNotice = (body) => {
  const db = readDb()
  if (body.id) {
    const index = db.notices.findIndex((item) => item.id === body.id)
    if (index === -1) return fail('公告不存在')
    db.notices[index] = { ...db.notices[index], ...body }
    writeDb(db)
    return ok(db.notices[index], '更新成功')
  }
  const item = { id: nextId(db.notices), createTime: Date.now(), author: body.author || '超级管理员', top: !!body.top, ...body }
  db.notices.unshift(item)
  writeDb(db)
  return ok(item, '发布成功')
}

const deleteNotices = (body) => {
  const db = readDb()
  const ids = body.ids || [body.id]
  db.notices = db.notices.filter((item) => !ids.includes(item.id))
  writeDb(db)
  return ok(true, '删除成功')
}

export const handleMockRequest = async (config) => {
  await wait()
  const method = (config.method || 'get').toLowerCase()
  const url = config.url || ''
  const body = getBody(config)
  const query = getQuery(config)

  if (url === '/auth/login' && method === 'post') return { data: handleLogin(body), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/auth/me' && method === 'get') return { data: handleMe(config), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/dashboard/summary' && method === 'get') return { data: ok(createStats(readDb())), status: 200, statusText: 'OK', headers: {}, config }

  if (url === '/users' && method === 'get') return { data: listUsers(query), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/users' && method === 'post') return { data: saveUser(body), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/users\/\d+$/.test(url) && method === 'put') return { data: saveUser({ ...body, id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/users\/\d+$/.test(url) && method === 'delete') return { data: deleteUsers({ id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/users/batch-delete' && method === 'post') return { data: deleteUsers(body), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/users\/\d+\/status$/.test(url) && method === 'patch') return { data: toggleUserStatus({ ...body, id: Number(url.split('/')[2]) }), status: 200, statusText: 'OK', headers: {}, config }

  if (url === '/products' && method === 'get') return { data: listProducts(query), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/products' && method === 'post') return { data: saveProduct(body), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/products\/\d+$/.test(url) && method === 'put') return { data: saveProduct({ ...body, id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/products\/\d+$/.test(url) && method === 'delete') return { data: deleteProducts({ id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/products/batch-delete' && method === 'post') return { data: deleteProducts(body), status: 200, statusText: 'OK', headers: {}, config }

  if (url === '/orders' && method === 'get') return { data: listOrders(query), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/orders\/\d+$/.test(url) && method === 'put') return { data: saveOrder({ ...body, id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }

  if (url === '/notices' && method === 'get') return { data: listNotices(query), status: 200, statusText: 'OK', headers: {}, config }
  if (url === '/notices' && method === 'post') return { data: saveNotice(body), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/notices\/\d+$/.test(url) && method === 'put') return { data: saveNotice({ ...body, id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }
  if (/^\/notices\/\d+$/.test(url) && method === 'delete') return { data: deleteNotices({ id: Number(url.split('/').pop()) }), status: 200, statusText: 'OK', headers: {}, config }

  return { data: fail(`未找到接口 ${method.toUpperCase()} ${url}`), status: 404, statusText: 'Not Found', headers: {}, config }
}
