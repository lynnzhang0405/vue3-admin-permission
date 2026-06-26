import { getJson, setJson } from '@/utils/storage'

const DB_KEY = 'mock-admin-db-v1'
const now = Date.now()
const day = 86400000

const createSeed = () => ({
  users: [
    { id: 1, name: '超级管理员', username: 'admin', password: 'admin123', role: 'super_admin', phone: '13800000001', email: 'admin@demo.com', dept: '总部', status: 'enabled', createTime: now - day * 32 },
    { id: 2, name: '普通用户A', username: 'user', password: 'user123', role: 'user', phone: '13800000002', email: 'user@demo.com', dept: '销售部', status: 'enabled', createTime: now - day * 21 },
    { id: 3, name: '访客账号', username: 'guest', password: 'guest123', role: 'guest', phone: '13800000003', email: 'guest@demo.com', dept: '访客', status: 'disabled', createTime: now - day * 12 },
    { id: 4, name: '张敏', username: 'zhangmin', password: '123456', role: 'user', phone: '13900112001', email: 'zhangmin@demo.com', dept: '运营部', status: 'enabled', createTime: now - day * 8 },
    { id: 5, name: '李阳', username: 'liyang', password: '123456', role: 'user', phone: '13900112002', email: 'liyang@demo.com', dept: '市场部', status: 'enabled', createTime: now - day * 5 }
  ],
  products: [
    { id: 1, name: '企业协同办公套件', category: '软件', price: 1888, stock: 120, status: 'on', image: '', desc: '企业级协同办公解决方案', createTime: now - day * 14 },
    { id: 2, name: '智能工位显示屏', category: '硬件', price: 3999, stock: 45, status: 'on', image: '', desc: '高清会议与工位显示设备', createTime: now - day * 18 },
    { id: 3, name: '数据驾驶舱服务', category: '服务', price: 6999, stock: 18, status: 'off', image: '', desc: '可视化大屏定制服务', createTime: now - day * 10 },
    { id: 4, name: '安全审计模块', category: '软件', price: 2599, stock: 76, status: 'on', image: '', desc: '权限审计与日志追踪模块', createTime: now - day * 6 }
  ],
  orders: [
    { id: 1, orderNo: 'NO202606240001', userName: '张敏', productName: '企业协同办公套件', amount: 1888, status: 'pending', payMethod: '支付宝', address: '上海市浦东新区', createTime: now - day * 2 },
    { id: 2, orderNo: 'NO202606240002', userName: '李阳', productName: '智能工位显示屏', amount: 3999, status: 'done', payMethod: '微信', address: '北京市朝阳区', createTime: now - day * 4 },
    { id: 3, orderNo: 'NO202606240003', userName: '普通用户A', productName: '数据驾驶舱服务', amount: 6999, status: 'cancel', payMethod: '银行卡', address: '深圳市南山区', createTime: now - day * 1 },
    { id: 4, orderNo: 'NO202606240004', userName: '超级管理员', productName: '安全审计模块', amount: 2599, status: 'done', payMethod: '支付宝', address: '杭州市滨江区', createTime: now - day * 8 }
  ],
  notices: [
    { id: 1, title: '系统升级公告', content: '<p>系统将于周末升级，升级期间部分功能短暂维护。</p>', author: '超级管理员', top: true, createTime: now - day * 3 },
    { id: 2, title: '权限策略更新', content: '<p>角色权限已经完成调整，请及时检查页面访问。</p>', author: '超级管理员', top: false, createTime: now - day * 9 }
  ]
})

export const readDb = () => {
  const data = getJson(DB_KEY, null)
  if (data) return data
  const seed = createSeed()
  setJson(DB_KEY, seed)
  return seed
}

export const writeDb = (value) => {
  setJson(DB_KEY, value)
  return value
}

export const resetDb = () => writeDb(createSeed())

export const clone = (value) => JSON.parse(JSON.stringify(value))
