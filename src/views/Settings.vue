<template>
  <div class="settings-page">
    <div class="page-header">
      <h2 class="page-title">设置</h2>
    </div>

    <div class="settings-section card" style="margin-bottom: 16px">
      <div class="card-header">
        <span class="card-title">外观</span>
      </div>
      <div class="card-body" style="padding: 0">
        <div class="setting-item">
          <div class="setting-info">
            <div class="setting-label">主题模式</div>
            <div class="setting-desc">选择深色或浅色主题</div>
          </div>
          <div class="theme-options">
            <button v-for="opt in themeOptions" :key="opt.value" class="theme-btn" :class="{ active: settings.theme === opt.value }" @click="settings.setTheme(opt.value)">
              <span v-html="opt.icon"></span>
              <span>{{ opt.label }}</span>
            </button>
          </div>
        </div>
        <div class="setting-item">
          <div class="setting-info">
            <div class="setting-label">货币单位</div>
            <div class="setting-desc">当前: {{ settings.currency }} {{ settings.currencyName }}</div>
          </div>
          <select :value="settings.currencyName" @change="handleCurrencyChange" class="form-input" style="width: 140px">
            <option v-for="c in currencyOptions" :key="c.value" :value="c.value">{{ c.symbol }} {{ c.label }}</option>
          </select>
        </div>
      </div>
    </div>

    <div class="settings-section card" style="margin-bottom: 16px">
      <div class="card-header">
        <span class="card-title">数据管理</span>
      </div>
      <div class="card-body" style="padding: 0">
        <div class="setting-item clickable" @click="exportData">
          <div class="setting-info">
            <div class="setting-label">导出数据</div>
            <div class="setting-desc">导出所有交易记录为 JSON 文件</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </div>
        <div class="setting-item clickable" @click="exportCSV">
          <div class="setting-info">
            <div class="setting-label">导出 CSV</div>
            <div class="setting-desc">导出交易记录为 CSV 格式</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14,2 14,8 20,8"/></svg>
        </div>
        <div class="setting-item clickable" @click="triggerImport">
          <div class="setting-info">
            <div class="setting-label">导入数据</div>
            <div class="setting-desc">从 JSON 文件导入交易记录</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
        </div>
        <input ref="fileInput" type="file" accept=".json" style="display:none" @change="handleImport" />
      </div>
    </div>

    <div class="settings-section card" style="margin-bottom: 16px">
      <div class="card-header">
        <span class="card-title">分类管理</span>
      </div>
      <div class="card-body" style="padding: 0">
        <div class="setting-item clickable" @click="catStore.resetToDefault()">
          <div class="setting-info">
            <div class="setting-label">重置分类</div>
            <div class="setting-desc">恢复默认分类设置</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
        </div>
        <div class="setting-item clickable" @click="accountsStore.resetToDefault()">
          <div class="setting-info">
            <div class="setting-label">重置账户</div>
            <div class="setting-desc">恢复默认账户设置</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1,4 1,10 7,10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/></svg>
        </div>
      </div>
    </div>

    <div class="settings-section card danger-zone">
      <div class="card-header">
        <span class="card-title" style="color: var(--danger)">危险操作</span>
      </div>
      <div class="card-body" style="padding: 0">
        <div class="setting-item clickable" @click="clearTransactions">
          <div class="setting-info">
            <div class="setting-label">清空交易记录</div>
            <div class="setting-desc">删除所有交易数据，此操作不可恢复</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
        </div>
        <div class="setting-item clickable" @click="clearAll">
          <div class="setting-info">
            <div class="setting-label">清除所有数据</div>
            <div class="setting-desc">删除所有数据并重置应用</div>
          </div>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--danger)" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
        </div>
      </div>
    </div>

    <div class="app-info">
      <p>智能记账 v1.0.0</p>
      <p class="text-secondary text-sm">Vue 3 + Vite 构建</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useSettingsStore } from '../stores/settings'
import { useTransactionsStore } from '../stores/transactions'
import { useCategoriesStore } from '../stores/categories'
import { useAccountsStore } from '../stores/accounts'
import { formatDate } from '../utils/format'

const settings = useSettingsStore()
const txnStore = useTransactionsStore()
const catStore = useCategoriesStore()
const accountsStore = useAccountsStore()

const fileInput = ref(null)

const themeOptions = [
  { value: 'light', label: '浅色', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>' },
  { value: 'dark', label: '深色', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>' },
  { value: 'auto', label: '跟随系统', icon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>' }
]

const currencyOptions = [
  { value: 'CNY', symbol: '¥', label: '人民币' },
  { value: 'USD', symbol: '$', label: '美元' },
  { value: 'EUR', symbol: '€', label: '欧元' },
  { value: 'GBP', symbol: '£', label: '英镑' },
  { value: 'JPY', symbol: '¥', label: '日元' }
]

function handleCurrencyChange(e) {
  const opt = currencyOptions.find(c => c.value === e.target.value)
  if (opt) settings.setCurrency(opt.symbol, opt.value)
}

function exportData() {
  const data = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    transactions: txnStore.transactions,
    categories: catStore.categories,
    accounts: accountsStore.accounts
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `记账数据_${formatDate(new Date(), 'YYYYMMDD')}.json`)
}

function exportCSV() {
  const headers = ['日期', '类型', '分类', '金额', '账户', '备注']
  const rows = txnStore.transactions.map(t => [
    formatDate(t.date, 'YYYY-MM-DD'),
    t.type === 'income' ? '收入' : '支出',
    t.categoryName,
    t.amount,
    t.accountName,
    t.note || ''
  ])
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
  const bom = '﻿'
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, `记账数据_${formatDate(new Date(), 'YYYYMMDD')}.csv`)
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function triggerImport() {
  fileInput.value?.click()
}

function handleImport(e) {
  const file = e.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result)
      if (data.transactions && Array.isArray(data.transactions)) {
        txnStore.importTransactions(data.transactions)
        alert(`成功导入 ${data.transactions.length} 条记录`)
      }
    } catch {
      alert('文件格式错误')
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

function clearTransactions() {
  if (confirm('确定要清空所有交易记录吗？此操作不可恢复！')) {
    txnStore.clearAll()
  }
}

function clearAll() {
  if (confirm('确定要清除所有数据吗？应用将重置为初始状态！')) {
    settings.clearAllData()
  }
}
</script>

<style scoped>
.settings-page {
  max-width: 700px;
}

.setting-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-light);
  gap: 16px;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-item.clickable {
  cursor: pointer;
  transition: background var(--transition-fast);
}

.setting-item.clickable:hover {
  background: var(--bg-hover);
}

.setting-info {
  flex: 1;
  min-width: 0;
}

.setting-label {
  font-weight: 500;
  color: var(--text-primary);
  font-size: 0.875rem;
}

.setting-desc {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-top: 2px;
}

.theme-options {
  display: flex;
  gap: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 3px;
}

.theme-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: all var(--transition-fast);
}

.theme-btn.active {
  background: var(--bg-card);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.danger-zone {
  border: 1px solid rgba(239, 68, 68, 0.2);
}

.app-info {
  text-align: center;
  padding: 32px 16px;
  color: var(--text-tertiary);
  font-size: 0.8125rem;
}
</style>
