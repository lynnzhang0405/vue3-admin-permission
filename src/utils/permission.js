export const roleLabels = {
  super_admin: '超级管理员',
  user: '普通用户',
  guest: '访客'
}

export const actionPermissions = {
  super_admin: [
    'user:add',
    'user:edit',
    'user:delete',
    'user:export',
    'user:batchDelete',
    'product:add',
    'product:edit',
    'product:delete',
    'product:export',
    'order:edit',
    'order:export',
    'notice:add',
    'notice:edit',
    'notice:delete'
  ],
  user: ['product:add', 'product:edit', 'product:delete', 'product:export', 'order:edit', 'order:export', 'notice:add', 'notice:edit'],
  guest: []
}

export const hasAction = (role, action) => actionPermissions[role || 'guest']?.includes(action)
