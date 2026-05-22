<template>
  <nav class="tabbar">
    <router-link v-for="item in tabs" :key="item.path" :to="item.path" class="tabbar-item" :class="{ active: isActive(item.path) }">
      <span class="tabbar-icon" v-html="item.icon"></span>
      <span class="tabbar-label">{{ item.label }}</span>
    </router-link>
    <router-link to="/add" class="tabbar-item tabbar-add">
      <span class="tabbar-add-btn">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </span>
    </router-link>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()

const icons = {
  home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>',
  list: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>',
  chart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
  settings: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
}

const tabs = [
  { path: '/', label: '首页', icon: icons.home },
  { path: '/transactions', label: '账单', icon: icons.list },
  { path: '/statistics', label: '统计', icon: icons.chart },
  { path: '/settings', label: '设置', icon: icons.settings }
]

function isActive(path) {
  return route.path === path
}
</script>

<style scoped>
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: var(--tabbar-height);
  background: var(--bg-card);
  border-top: 1px solid var(--border-light);
  display: none;
  align-items: center;
  justify-content: space-around;
  z-index: 100;
  padding: 0 8px;
  padding-bottom: env(safe-area-inset-bottom);
}

.tabbar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 6px 12px;
  color: var(--text-tertiary);
  text-decoration: none;
  transition: color var(--transition-fast);
  min-width: 56px;
}

.tabbar-item.active {
  color: var(--primary);
}

.tabbar-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
}

.tabbar-label {
  font-size: 0.625rem;
  font-weight: 500;
}

.tabbar-add {
  position: relative;
}

.tabbar-add-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-md);
  margin-top: -16px;
  transition: transform var(--transition-fast);
}

.tabbar-add-btn:hover {
  transform: scale(1.05);
}

@media (max-width: 1023px) {
  .tabbar {
    display: flex;
  }
}
</style>
