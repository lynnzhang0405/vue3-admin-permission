<template>
  <div class="page-shell">
    <div class="page-head">
      <div>
        <h2 class="page-title">首页数据看板</h2>
        <div class="page-subtitle">核心经营指标与趋势分析</div>
      </div>
    </div>

    <el-row :gutter="16" class="stat-grid">
      <el-col v-for="item in cards" :key="item.label" :xs="24" :sm="12" :lg="6">
        <div class="stat-card app-card">
          <div class="stat-label">{{ item.label }}</div>
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-trend">{{ item.trend }}</div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="chart-grid">
      <el-col :xs="24" :lg="12"><div class="chart-card app-card"><div class="chart-title">月度营收趋势</div><BaseChart :option="revenueOption" /></div></el-col>
      <el-col :xs="24" :lg="12"><div class="chart-card app-card"><div class="chart-title">月度订单统计</div><BaseChart :option="ordersOption" /></div></el-col>
      <el-col :xs="24" :lg="12"><div class="chart-card app-card"><div class="chart-title">商品分类占比</div><BaseChart :option="pieOption" /></div></el-col>
      <el-col :xs="24" :lg="12"><div class="chart-card app-card"><div class="chart-title">经营概览</div><div class="overview-list"><div v-for="item in overview" :key="item.label" class="overview-item"><span>{{ item.label }}</span><strong>{{ item.value }}</strong></div></div></div></el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import BaseChart from '@/components/BaseChart.vue'
import { getDashboardSummaryApi } from '@/api/dashboard'
import { formatMoney } from '@/utils/format'

defineOptions({ name: 'Dashboard' })

const summary = ref({
  cards: { userTotal: 0, orderTotal: 0, productTotal: 0, revenueTotal: 0 },
  charts: { revenue: { labels: [], series: [] }, orders: { labels: [], series: [] }, products: [] }
})

onMounted(async () => {
  summary.value = await getDashboardSummaryApi()
})

const cards = computed(() => [
  { label: '用户总数', value: summary.value.cards.userTotal, trend: '较上月 +12%' },
  { label: '订单数量', value: summary.value.cards.orderTotal, trend: '较上周 +8%' },
  { label: '商品数量', value: summary.value.cards.productTotal, trend: '稳定增长' },
  { label: '总营收', value: formatMoney(summary.value.cards.revenueTotal), trend: '本月提升明显' }
])

const revenueOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 40, right: 20, top: 30, bottom: 30 },
  xAxis: { type: 'category', data: summary.value.charts.revenue.labels },
  yAxis: { type: 'value' },
  series: [{ type: 'line', smooth: true, data: summary.value.charts.revenue.series, areaStyle: {} }]
}))

const ordersOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  grid: { left: 40, right: 20, top: 30, bottom: 30 },
  xAxis: { type: 'category', data: summary.value.charts.orders.labels },
  yAxis: { type: 'value' },
  series: [{ type: 'bar', data: summary.value.charts.orders.series, barMaxWidth: 28 }]
}))

const pieOption = computed(() => ({
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [{ type: 'pie', radius: ['42%', '68%'], data: summary.value.charts.products }]
}))

const overview = computed(() => [
  { label: '今日新增用户', value: 8 },
  { label: '待处理订单', value: 3 },
  { label: '已发布公告', value: 2 },
  { label: '库存预警商品', value: 1 }
])
</script>

<style scoped>
.stat-grid,
.chart-grid {
  margin-bottom: 16px;
}

.stat-card,
.chart-card {
  padding: 18px;
}

.stat-label,
.chart-title {
  color: var(--app-text-soft);
  font-size: 13px;
}

.stat-value {
  font-size: 28px;
  font-weight: 800;
  margin: 10px 0 8px;
}

.stat-trend {
  color: var(--app-primary);
  font-size: 12px;
}

.overview-list {
  display: grid;
  gap: 14px;
  padding-top: 12px;
}

.overview-item {
  display: flex;
  justify-content: space-between;
  padding: 14px;
  background: var(--app-panel-soft);
  border-radius: 10px;
}
</style>
