<template>
  <el-container class="layout-root">
    <el-aside :width="appStore.sidebarCollapsed ? '72px' : '240px'" class="layout-aside">
      <div class="brand">
        <div class="brand-mark">A</div>
        <transition name="fade">
          <div v-if="!appStore.sidebarCollapsed" class="brand-text">
            <div class="brand-title">企业权限后台</div>
            <div class="brand-sub">Admin Console</div>
          </div>
        </transition>
      </div>

      <el-menu
        :default-active="route.path"
        class="side-menu"
        :collapse="appStore.sidebarCollapsed"
        :collapse-transition="false"
        router
        background-color="transparent"
        text-color="inherit"
        active-text-color="var(--app-primary)"
      >
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="`/${item.path}`">
          <el-icon><component :is="iconMap[item.meta.icon]" /></el-icon>
          <span>{{ item.meta.title }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="layout-header">
        <div class="header-left">
          <el-button text @click="appStore.toggleSidebar">
            <el-icon><Fold v-if="!appStore.sidebarCollapsed" /><Expand v-else /></el-icon>
          </el-button>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
              {{ item.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-tooltip content="切换主题" placement="bottom">
            <el-button circle plain @click="appStore.toggleTheme">
              <el-icon><Moon v-if="appStore.theme === 'light'" /><Sunny v-else /></el-icon>
            </el-button>
          </el-tooltip>
          <el-dropdown>
            <span class="user-chip">
              <el-avatar :size="30">{{ userStore.user?.name?.slice(0, 1) || 'A' }}</el-avatar>
              <span>{{ userStore.user?.name }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <div class="tabs-bar app-card">
        <div class="tabs-actions">
          <el-button-group>
            <el-button size="small" @click="refreshCurrent"><el-icon><Refresh /></el-icon></el-button>
            <el-button size="small" @click="closeCurrent"><el-icon><Close /></el-icon></el-button>
            <el-button size="small" @click="closeOthers"><el-icon><More /></el-icon></el-button>
            <el-button size="small" @click="closeAll"><el-icon><Delete /></el-icon></el-button>
          </el-button-group>
        </div>

        <el-tabs
          v-model="tabsStore.activePath"
          type="card"
          class="tab-strip"
          @tab-click="handleTabClick"
          @tab-remove="handleTabRemove"
        >
          <el-tab-pane
            v-for="tab in tabsStore.tabs"
            :key="tab.path"
            :label="tab.title"
            :name="tab.path"
            :closable="tab.path !== '/dashboard'"
          />
        </el-tabs>
      </div>

      <el-main class="layout-main">
        <router-view v-slot="{ Component, route: currentRoute }">
          <keep-alive :include="cachedNames">
            <component :is="Component" :key="getViewKey(currentRoute)" />
          </keep-alive>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import { useTabsStore } from '@/stores/tabs'
import { useUserStore } from '@/stores/user'
import { routeMap } from '@/router/routes'
import { BellFilled, Close, Delete, Expand, Fold, GoodsFilled, HomeFilled, List, More, Moon, Refresh, Sunny, UserFilled } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const tabsStore = useTabsStore()
const userStore = useUserStore()

const iconMap = { HomeFilled, UserFilled, GoodsFilled, List, BellFilled }
const menuItems = computed(() => routeMap.filter((item) => item.meta.roles.includes(userStore.role)))
const breadcrumbs = computed(() => route.matched.filter((item) => item.meta?.title))
const cachedNames = computed(() => tabsStore.tabs.filter((item) => item.keepAlive).map((item) => item.name))
const getViewKey = (currentRoute) => `${currentRoute.fullPath}:${tabsStore.refreshVersion[currentRoute.path] || 0}`

const handleLogout = () => userStore.logout()
const handleTabClick = (pane) => router.push(pane.props?.name || pane.paneName || pane.name)
const handleTabRemove = (name) => {
  const target = tabsStore.removeTab(name)
  router.push(target)
}
const refreshCurrent = () => tabsStore.refresh(route.path)
const closeCurrent = () => {
  const target = tabsStore.removeTab(route.path)
  router.push(target)
}
const closeOthers = () => tabsStore.closeOtherTabs(route.path)
const closeAll = () => {
  tabsStore.closeAllTabs()
  router.push('/dashboard')
}
</script>

<style scoped>
.layout-root {
  height: 100vh;
  background: var(--app-bg);
}

.layout-aside {
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #20408f 0%, #17306a 100%);
  color: #fff;
  transition: width 0.2s ease;
  overflow: hidden;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-mark {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.14);
  display: grid;
  place-items: center;
  font-weight: 800;
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
}

.brand-sub {
  font-size: 12px;
  opacity: 0.72;
  margin-top: 2px;
}

.side-menu {
  flex: 1;
  border-right: none;
}

.layout-header {
  height: 64px;
  background: var(--app-panel);
  border-bottom: 1px solid var(--app-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 14px;
}

.user-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.tabs-bar {
  margin: 12px 12px 0;
  padding: 10px 12px 0;
}

.tabs-actions {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
}

.tab-strip :deep(.el-tabs__header) {
  margin: 0;
}

.layout-main {
  padding: 12px;
  overflow: auto;
}
</style>
