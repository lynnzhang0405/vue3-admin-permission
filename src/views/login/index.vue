<template>
  <div class="login-page">
    <div class="login-card app-card">
      <div class="login-head">
        <h1>企业级权限管理后台</h1>
        <p>账号登录后即可进入演示环境</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="admin / user / guest" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="请输入密码" />
        </el-form-item>
        <div class="login-extra">
          <el-checkbox v-model="form.remember">记住密码</el-checkbox>
          <el-button text type="primary" @click="fillDemo">填充演示账号</el-button>
        </div>
        <el-button type="primary" class="login-btn" :loading="loading" @click="submit">登录</el-button>
      </el-form>

      <div class="demo-hint">演示账号：admin/admin123、user/user123、guest/guest123</div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref()
const loading = ref(false)
const remembered = userStore.remembered || {}

const form = reactive({
  username: remembered.username || 'admin',
  password: remembered.password || 'admin123',
  remember: !!remembered.username
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const fillDemo = () => {
  form.username = 'admin'
  form.password = 'admin123'
}

const submit = async () => {
  await formRef.value.validate()
  loading.value = true
  try {
    await userStore.login(form)
    ElMessage.success('登录成功')
    router.replace('/dashboard')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(135deg, rgba(47, 111, 237, 0.14), rgba(47, 111, 237, 0.03)), var(--app-bg);
}

.login-card {
  width: min(420px, 100%);
  padding: 34px;
}

.login-head h1 {
  margin: 0;
  font-size: 24px;
}

.login-head p,
.demo-hint {
  color: var(--app-text-soft);
}

.login-head p {
  margin: 8px 0 24px;
}

.login-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.login-btn {
  width: 100%;
}

.demo-hint {
  margin-top: 18px;
  font-size: 12px;
  line-height: 1.6;
}
</style>
