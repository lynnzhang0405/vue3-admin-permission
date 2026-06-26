<template>
  <div ref="elRef" class="chart-box"></div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'

const props = defineProps({ option: { type: Object, default: () => ({}) } })
const elRef = ref()
let chart = null
let observer = null

const render = () => {
  if (!chart) return
  chart.setOption(props.option, true)
  chart.resize()
}

onMounted(() => {
  chart = echarts.init(elRef.value)
  render()
  observer = new ResizeObserver(() => chart && chart.resize())
  observer.observe(elRef.value)
})

watch(() => props.option, render, { deep: true })

onBeforeUnmount(() => {
  observer?.disconnect()
  chart?.dispose()
})
</script>

<style scoped>
.chart-box { width: 100%; height: 320px; }
</style>
