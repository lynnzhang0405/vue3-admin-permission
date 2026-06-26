<template>
  <div class="page-shell">
    <div class="page-head">
      <div>
        <h2 class="page-title">公告管理</h2>
        <div class="page-subtitle">支持富文本编辑、发布、编辑与删除</div>
      </div>
      <div class="toolbar">
        <el-button v-if="can('notice:add')" type="primary" @click="openForm()">发布公告</el-button>
      </div>
    </div>

    <div class="app-card table-wrap">
      <el-table :data="rows">
        <el-table-column prop="title" label="标题" min-width="180" />
        <el-table-column prop="author" label="发布人" min-width="120" />
        <el-table-column prop="top" label="置顶" min-width="90">
          <template #default="{ row }">
            <el-tag :type="row.top ? 'danger' : 'info'">{{ row.top ? '置顶' : '普通' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="发布时间" min-width="180">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" min-width="180" fixed="right">
          <template #default="{ row }">
            <el-button v-if="can('notice:edit')" type="primary" link @click="openForm(row)">编辑</el-button>
            <el-button v-if="can('notice:delete')" type="danger" link @click="removeRow(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[5, 10, 20]"
          @current-change="loadData"
          @size-change="loadData"
        />
      </div>
    </div>

    <el-dialog v-model="formVisible" :title="form.id ? '编辑公告' : '发布公告'" width="760px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="置顶"><el-switch v-model="form.top" /></el-form-item>
        <el-form-item label="内容" prop="content"><RichTextEditor v-model="form.content" /></el-form-item>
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
import { createNoticeApi, deleteNoticeApi, getNoticesApi, updateNoticeApi } from '@/api/notices'
import { formatDateTime } from '@/utils/format'
import { hasAction } from '@/utils/permission'
import { useUserStore } from '@/stores/user'
import RichTextEditor from '@/components/RichTextEditor.vue'

defineOptions({ name: 'Notices' })

const userStore = useUserStore()
const can = (action) => hasAction(userStore.role, action)
const query = reactive({ page: 1, pageSize: 10 })
const rows = ref([])
const total = ref(0)
const formVisible = ref(false)
const formRef = ref()
const form = reactive({ id: null, title: '', content: '<p>请输入公告内容</p>', top: false, author: '超级管理员' })

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  content: [{ required: true, message: '请输入内容', trigger: 'change' }]
}

const loadData = async () => {
  const data = await getNoticesApi(query)
  rows.value = data.list
  total.value = data.total
}

const clearForm = () => Object.assign(form, { id: null, title: '', content: '<p>请输入公告内容</p>', top: false, author: '超级管理员' })

const openForm = (row = null) => {
  clearForm()
  if (row) Object.assign(form, row)
  formVisible.value = true
}

const saveForm = async () => {
  await formRef.value.validate()
  if (form.id) await updateNoticeApi(form.id, { ...form })
  else await createNoticeApi({ ...form, author: userStore.user?.name || '超级管理员' })
  ElMessage.success('保存成功')
  formVisible.value = false
  loadData()
}

const removeRow = async (row) => {
  await ElMessageBox.confirm(`确认删除公告「${row.title}」吗？`, '提示', { type: 'warning' })
  await deleteNoticeApi(row.id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.pager {
  display: flex;
  justify-content: flex-end;
  padding: 14px 16px 18px;
}
</style>
