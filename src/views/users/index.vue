<template>
  <div class="page-shell">
    <div class="page-head">
      <div>
        <h2 class="page-title">用户管理</h2>
        <div class="page-subtitle">支持新增、编辑、删除、批量删除与导出</div>
      </div>
      <div class="toolbar">
        <el-button v-if="can('user:add')" type="primary" @click="openForm()">新增用户</el-button>
        <el-button v-if="can('user:export')" @click="exportRows">导出 Excel</el-button>
      </div>
    </div>

    <div class="app-card filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="姓名/账号/手机/邮箱" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 130px">
            <el-option label="启用" value="enabled" />
            <el-option label="禁用" value="disabled" />
          </el-select>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="query.role" placeholder="全部" clearable style="width: 150px">
            <el-option label="超级管理员" value="super_admin" />
            <el-option label="普通用户" value="user" />
            <el-option label="访客" value="guest" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button v-if="can('user:batchDelete')" type="danger" plain :disabled="!selectedRows.length" @click="batchDelete">批量删除</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="app-card table-wrap">
      <el-table :data="rows" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column prop="name" label="姓名" min-width="120" />
        <el-table-column prop="username" label="账号" min-width="120" />
        <el-table-column prop="role" label="角色" min-width="120">
          <template #default="{ row }">{{ roleLabel(row.role) }}</template>
        </el-table-column>
        <el-table-column prop="dept" label="部门" min-width="120" />
        <el-table-column prop="phone" label="手机" min-width="140" />
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="status" label="状态" min-width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
              {{ row.status === 'enabled' ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="210" fixed="right">
          <template #default="{ row }">
            <el-button v-if="can('user:edit')" type="primary" link @click="openForm(row)">编辑</el-button>
            <el-button v-if="can('user:delete')" type="danger" link @click="removeRow(row)">删除</el-button>
            <el-button v-if="can('user:edit')" type="primary" link @click="toggleStatus(row)">
              {{ row.status === 'enabled' ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[5, 10, 20, 50]"
          @current-change="loadData"
          @size-change="loadData"
        />
      </div>
    </div>

    <el-dialog v-model="formVisible" :title="form.id ? '编辑用户' : '新增用户'" width="560px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="姓名" prop="name"><el-input v-model="form.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="账号" prop="username"><el-input v-model="form.username" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="密码" prop="password"><el-input v-model="form.password" type="password" show-password /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="角色" prop="role"><el-select v-model="form.role"><el-option label="超级管理员" value="super_admin" /><el-option label="普通用户" value="user" /><el-option label="访客" value="guest" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="部门"><el-input v-model="form.dept" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="手机" prop="phone"><el-input v-model="form.phone" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="邮箱" prop="email"><el-input v-model="form.email" /></el-form-item></el-col>
          <el-col :span="24"><el-form-item label="状态"><el-switch v-model="enabledSwitch" :active-value="true" :inactive-value="false" /></el-form-item></el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="form-actions">
          <el-button @click="formVisible = false">取消</el-button>
          <el-button type="primary" @click="saveForm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, ref, reactive } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { batchDeleteUsersApi, createUserApi, deleteUserApi, getUsersApi, updateUserApi, updateUserStatusApi } from '@/api/users'
import { exportToExcel } from '@/utils/exportExcel'
import { formatDateTime } from '@/utils/format'
import { hasAction } from '@/utils/permission'
import { useUserStore } from '@/stores/user'

defineOptions({ name: 'Users' })

const userStore = useUserStore()
const query = reactive({ keyword: '', status: '', role: '', page: 1, pageSize: 10 })
const rows = ref([])
const total = ref(0)
const selectedRows = ref([])
const formVisible = ref(false)
const formRef = ref()
const enabledSwitch = ref(true)
const form = reactive({ id: null, name: '', username: '', password: '', role: 'user', dept: '', phone: '', email: '', status: 'enabled' })

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  phone: [{ required: true, message: '请输入手机号码', trigger: 'blur' }],
  email: [{ required: true, message: '请输入邮箱', trigger: 'blur' }]
}

const can = (action) => hasAction(userStore.role, action)
const roleLabel = (role) => ({ super_admin: '超级管理员', user: '普通用户', guest: '访客' }[role] || role)

const loadData = async () => {
  const data = await getUsersApi(query)
  rows.value = data.list
  total.value = data.total
}

const resetQuery = () => {
  Object.assign(query, { keyword: '', status: '', role: '', page: 1, pageSize: 10 })
  loadData()
}

const onSelectionChange = (val) => {
  selectedRows.value = val
}

const clearForm = () => Object.assign(form, { id: null, name: '', username: '', password: '', role: 'user', dept: '', phone: '', email: '', status: 'enabled' })

const openForm = (row = null) => {
  clearForm()
  if (row) Object.assign(form, { ...row, password: '' })
  enabledSwitch.value = (row?.status || 'enabled') === 'enabled'
  formVisible.value = true
}

const saveForm = async () => {
  await formRef.value.validate()
  const payload = { ...form, status: enabledSwitch.value ? 'enabled' : 'disabled' }
  if (payload.id) await updateUserApi(payload.id, payload)
  else await createUserApi(payload)
  ElMessage.success('保存成功')
  formVisible.value = false
  loadData()
}

const removeRow = async (row) => {
  await ElMessageBox.confirm(`确认删除用户「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteUserApi(row.id)
  ElMessage.success('删除成功')
  loadData()
}

const batchDelete = async () => {
  const ids = selectedRows.value.map((item) => item.id)
  await ElMessageBox.confirm(`确认删除选中的 ${ids.length} 条记录吗？`, '提示', { type: 'warning' })
  await batchDeleteUsersApi(ids)
  ElMessage.success('批量删除成功')
  selectedRows.value = []
  loadData()
}

const toggleStatus = async (row) => {
  const status = row.status === 'enabled' ? 'disabled' : 'enabled'
  await updateUserStatusApi(row.id, status)
  ElMessage.success('状态已更新')
  loadData()
}

const exportRows = async () => {
  const data = await getUsersApi({ ...query, page: 1, pageSize: 9999 })
  exportToExcel(
    data.list.map((item) => ({
      姓名: item.name,
      账号: item.username,
      角色: roleLabel(item.role),
      部门: item.dept,
      手机: item.phone,
      邮箱: item.email,
      状态: item.status === 'enabled' ? '启用' : '禁用',
      创建时间: formatDateTime(item.createTime)
    })),
    '用户数据'
  )
}

onMounted(loadData)
</script>

<style scoped>
.filter-card {
  padding: 16px;
  margin-bottom: 16px;
}

.pager {
  display: flex;
  justify-content: flex-end;
  padding: 14px 16px 18px;
}
</style>
