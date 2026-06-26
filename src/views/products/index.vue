<template>
  <div class="page-shell">
    <div class="page-head">
      <div>
        <h2 class="page-title">商品管理</h2>
        <div class="page-subtitle">支持分类筛选、图片上传、导出与批量删除</div>
      </div>
      <div class="toolbar">
        <el-button v-if="can('product:add')" type="primary" @click="openForm()">新增商品</el-button>
        <el-button v-if="can('product:export')" @click="exportRows">导出 Excel</el-button>
      </div>
    </div>

    <div class="app-card filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="名称/描述" clearable style="width: 220px" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.category" clearable placeholder="全部" style="width: 150px">
            <el-option label="软件" value="软件" />
            <el-option label="硬件" value="硬件" />
            <el-option label="服务" value="服务" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
          <el-button v-if="can('product:delete')" type="danger" plain :disabled="!selectedRows.length" @click="batchDelete">批量删除</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="app-card table-wrap">
      <el-table :data="rows" @selection-change="onSelectionChange">
        <el-table-column type="selection" width="48" />
        <el-table-column prop="image" label="图片" width="90">
          <template #default="{ row }">
            <el-image v-if="row.image" :src="row.image" fit="cover" style="width: 56px; height: 56px; border-radius: 8px" />
            <div v-else class="img-placeholder">暂无</div>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="160" />
        <el-table-column prop="category" label="分类" min-width="100" />
        <el-table-column prop="price" label="价格" min-width="120">
          <template #default="{ row }">￥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="stock" label="库存" min-width="100" />
        <el-table-column prop="status" label="状态" min-width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'on' ? 'success' : 'info'">
              {{ row.status === 'on' ? '上架' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="180">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="180" fixed="right">
          <template #default="{ row }">
            <el-button v-if="can('product:edit')" type="primary" link @click="openForm(row)">编辑</el-button>
            <el-button v-if="can('product:delete')" type="danger" link @click="removeRow(row)">删除</el-button>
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

    <el-dialog v-model="formVisible" :title="form.id ? '编辑商品' : '新增商品'" width="680px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="12"><el-form-item label="名称" prop="name"><el-input v-model="form.name" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="分类" prop="category"><el-select v-model="form.category"><el-option label="软件" value="软件" /><el-option label="硬件" value="硬件" /><el-option label="服务" value="服务" /></el-select></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="价格" prop="price"><el-input-number v-model="form.price" :min="0" :precision="2" :step="100" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="库存" prop="stock"><el-input-number v-model="form.stock" :min="0" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态"><el-switch v-model="form.status" active-value="on" inactive-value="off" active-text="上架" inactive-text="下架" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="图片"><el-upload :show-file-list="false" :before-upload="handleBeforeUpload" accept="image/*"><el-button>上传图片</el-button></el-upload></el-form-item></el-col>
          <el-col :span="24" v-if="form.image"><el-image :src="form.image" style="width: 120px; height: 120px; border-radius: 10px" fit="cover" /></el-col>
          <el-col :span="24"><el-form-item label="描述"><el-input v-model="form.desc" type="textarea" :rows="4" /></el-form-item></el-col>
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
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { batchDeleteProductsApi, createProductApi, deleteProductApi, getProductsApi, updateProductApi } from '@/api/products'
import { exportToExcel } from '@/utils/exportExcel'
import { formatDateTime } from '@/utils/format'
import { hasAction } from '@/utils/permission'
import { useUserStore } from '@/stores/user'

defineOptions({ name: 'Products' })

const userStore = useUserStore()
const can = (action) => hasAction(userStore.role, action)
const query = reactive({ keyword: '', category: '', page: 1, pageSize: 10 })
const rows = ref([])
const total = ref(0)
const selectedRows = ref([])
const formVisible = ref(false)
const formRef = ref()
const form = reactive({ id: null, name: '', category: '软件', price: 0, stock: 0, status: 'on', image: '', desc: '' })

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }],
  price: [{ required: true, message: '请输入价格', trigger: 'change' }],
  stock: [{ required: true, message: '请输入库存', trigger: 'change' }]
}

const loadData = async () => {
  const data = await getProductsApi(query)
  rows.value = data.list
  total.value = data.total
}

const resetQuery = () => {
  Object.assign(query, { keyword: '', category: '', page: 1, pageSize: 10 })
  loadData()
}

const onSelectionChange = (val) => {
  selectedRows.value = val
}

const clearForm = () => Object.assign(form, { id: null, name: '', category: '软件', price: 0, stock: 0, status: 'on', image: '', desc: '' })

const openForm = (row = null) => {
  clearForm()
  if (row) Object.assign(form, row)
  formVisible.value = true
}

const handleBeforeUpload = async (file) => {
  const reader = new FileReader()
  reader.onload = () => {
    form.image = reader.result
  }
  reader.readAsDataURL(file)
  return false
}

const saveForm = async () => {
  await formRef.value.validate()
  if (form.id) await updateProductApi(form.id, { ...form })
  else await createProductApi({ ...form })
  ElMessage.success('保存成功')
  formVisible.value = false
  loadData()
}

const removeRow = async (row) => {
  await ElMessageBox.confirm(`确认删除商品「${row.name}」吗？`, '提示', { type: 'warning' })
  await deleteProductApi(row.id)
  ElMessage.success('删除成功')
  loadData()
}

const batchDelete = async () => {
  const ids = selectedRows.value.map((item) => item.id)
  await ElMessageBox.confirm(`确认删除选中的 ${ids.length} 条商品吗？`, '提示', { type: 'warning' })
  await batchDeleteProductsApi(ids)
  selectedRows.value = []
  ElMessage.success('批量删除成功')
  loadData()
}

const exportRows = async () => {
  const data = await getProductsApi({ ...query, page: 1, pageSize: 9999 })
  exportToExcel(
    data.list.map((item) => ({
      名称: item.name,
      分类: item.category,
      价格: item.price,
      库存: item.stock,
      状态: item.status === 'on' ? '上架' : '下架',
      描述: item.desc,
      创建时间: formatDateTime(item.createTime)
    })),
    '商品数据'
  )
}

onMounted(loadData)
</script>

<style scoped>
.filter-card {
  padding: 16px;
  margin-bottom: 16px;
}

.img-placeholder {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  background: var(--app-primary-soft);
  display: grid;
  place-items: center;
  color: var(--app-primary);
  font-size: 12px;
}

.pager {
  display: flex;
  justify-content: flex-end;
  padding: 14px 16px 18px;
}
</style>
