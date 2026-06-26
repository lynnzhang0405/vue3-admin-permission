<template>
  <div class="page-shell">
    <div class="page-head">
      <div>
        <h2 class="page-title">订单管理</h2>
        <div class="page-subtitle">支持状态筛选、详情查看、编辑与导出</div>
      </div>
      <div class="toolbar">
        <el-button @click="exportRows">批量导出 Excel</el-button>
      </div>
    </div>

    <div class="app-card filter-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" clearable placeholder="订单号/客户/商品/地址" style="width: 260px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" clearable placeholder="全部" style="width: 140px">
            <el-option label="待付款" value="pending" />
            <el-option label="已完成" value="done" />
            <el-option label="已取消" value="cancel" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="app-card table-wrap">
      <el-table :data="rows">
        <el-table-column prop="orderNo" label="订单号" min-width="180" />
        <el-table-column prop="userName" label="客户" min-width="100" />
        <el-table-column prop="productName" label="商品" min-width="160" />
        <el-table-column prop="amount" label="金额" min-width="100">
          <template #default="{ row }">￥{{ row.amount }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" min-width="110">
          <template #default="{ row }">
            <el-tag :type="statusType(row.status)">{{ statusLabel(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="下单时间" min-width="180">
          <template #default="{ row }">{{ formatDateTime(row.createTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="showDetail(row)">详情</el-button>
            <el-button type="primary" link @click="openEdit(row)">编辑</el-button>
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

    <el-dialog v-model="detailVisible" title="订单详情" width="560px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="订单号">{{ currentRow.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ currentRow.userName }}</el-descriptions-item>
        <el-descriptions-item label="商品">{{ currentRow.productName }}</el-descriptions-item>
        <el-descriptions-item label="金额">￥{{ currentRow.amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ statusLabel(currentRow.status) }}</el-descriptions-item>
        <el-descriptions-item label="支付方式">{{ currentRow.payMethod }}</el-descriptions-item>
        <el-descriptions-item label="收货地址">{{ currentRow.address }}</el-descriptions-item>
        <el-descriptions-item label="下单时间">{{ formatDateTime(currentRow.createTime) }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>

    <el-dialog v-model="editVisible" title="编辑订单" width="520px">
      <el-form ref="formRef" :model="editForm" label-width="90px">
        <el-form-item label="订单状态">
          <el-select v-model="editForm.status">
            <el-option label="待付款" value="pending" />
            <el-option label="已完成" value="done" />
            <el-option label="已取消" value="cancel" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额">
          <el-input-number v-model="editForm.amount" :min="0" :precision="2" />
        </el-form-item>
        <el-form-item label="收货地址">
          <el-input v-model="editForm.address" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="form-actions">
          <el-button @click="editVisible = false">取消</el-button>
          <el-button type="primary" @click="saveEdit">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getOrdersApi, updateOrderApi } from '@/api/orders'
import { exportToExcel } from '@/utils/exportExcel'
import { formatDateTime } from '@/utils/format'

defineOptions({ name: 'Orders' })

const query = reactive({ keyword: '', status: '', page: 1, pageSize: 10 })
const rows = ref([])
const total = ref(0)
const detailVisible = ref(false)
const editVisible = ref(false)
const currentRow = reactive({})
const editForm = reactive({ id: null, status: 'pending', amount: 0, address: '' })

const statusLabel = (value) => ({ pending: '待付款', done: '已完成', cancel: '已取消' }[value] || value)
const statusType = (value) => ({ pending: 'warning', done: 'success', cancel: 'info' }[value] || '')

const loadData = async () => {
  const data = await getOrdersApi(query)
  rows.value = data.list
  total.value = data.total
}

const resetQuery = () => {
  Object.assign(query, { keyword: '', status: '', page: 1, pageSize: 10 })
  loadData()
}

const showDetail = (row) => {
  Object.assign(currentRow, row)
  detailVisible.value = true
}

const openEdit = (row) => {
  Object.assign(editForm, row)
  editVisible.value = true
}

const saveEdit = async () => {
  await updateOrderApi(editForm.id, { ...editForm })
  editVisible.value = false
  ElMessage.success('保存成功')
  loadData()
}

const exportRows = async () => {
  const data = await getOrdersApi({ ...query, page: 1, pageSize: 9999 })
  exportToExcel(
    data.list.map((item) => ({
      订单号: item.orderNo,
      客户: item.userName,
      商品: item.productName,
      金额: item.amount,
      状态: statusLabel(item.status),
      支付方式: item.payMethod,
      地址: item.address,
      下单时间: formatDateTime(item.createTime)
    })),
    '订单数据'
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
