<template>
  <div class="not-found">
    <h2>页面不存在</h2>
    <el-button type="primary" @click="$router.push('/dashboard')">返回首页</el-button>
  </div>
</template>

<style scoped>
.not-found {
  min-height: 100vh;
  display: grid;
  place-items: center;
  gap: 16px;
}
</style>
