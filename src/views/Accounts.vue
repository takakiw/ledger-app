<template>
  <div class="accounts-page">
    <div class="page-header flex-between">
      <div>
        <h2 class="page-title">账户管理</h2>
        <p class="page-subtitle">总资产 {{ settings.currency }}{{ formatAmount(accountsStore.totalBalance) }}</p>
      </div>
      <button class="btn btn-primary btn-sm" @click="openAdd">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        添加账户
      </button>
    </div>

    <div class="accounts-grid">
      <div v-for="acc in accountsStore.accounts" :key="acc.id" class="account-card card" @click="openEdit(acc)">
        <div class="account-icon" :style="{ background: acc.color + '20', color: acc.color }">
          {{ acc.icon }}
        </div>
        <div class="account-info">
          <div class="account-name">{{ acc.name }}</div>
          <div class="account-type">{{ typeLabels[acc.type] || acc.type }}</div>
        </div>
        <div class="account-balance" :class="acc.balance >= 0 ? '' : 'amount-expense'">
          {{ settings.currency }}{{ formatAmount(acc.balance) }}
        </div>
      </div>
    </div>

    <Modal :visible="showModal" :title="editingAccount ? '编辑账户' : '添加账户'" size="sm" @close="showModal = false">
      <div class="form-group">
        <label class="form-label">账户名称</label>
        <input v-model="form.name" type="text" class="form-input" placeholder="如：招商银行" />
      </div>
      <div class="form-group">
        <label class="form-label">账户图标</label>
        <div class="icon-grid">
          <span v-for="icon in iconOptions" :key="icon" class="icon-option" :class="{ selected: form.icon === icon }" @click="form.icon = icon">{{ icon }}</span>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">账户类型</label>
        <select v-model="form.type" class="form-input">
          <option value="cash">现金</option>
          <option value="debit">储蓄卡</option>
          <option value="credit">信用卡</option>
          <option value="electronic">电子钱包</option>
          <option value="other">其他</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">初始余额</label>
        <input v-model.number="form.balance" type="number" class="form-input" placeholder="0.00" />
      </div>
      <div class="form-group">
        <label class="form-label">颜色</label>
        <div class="color-grid">
          <span v-for="c in colorOptions" :key="c" class="color-option" :class="{ selected: form.color === c }" :style="{ background: c }" @click="form.color = c"></span>
        </div>
      </div>
      <template #footer>
        <button v-if="editingAccount" class="btn btn-danger btn-sm" @click="handleDelete">删除</button>
        <div style="flex:1"></div>
        <button class="btn btn-outline" @click="showModal = false">取消</button>
        <button class="btn btn-primary" @click="handleSave">保存</button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useAccountsStore } from '../stores/accounts'
import { useSettingsStore } from '../stores/settings'
import { formatAmount } from '../utils/format'
import Modal from '../components/common/Modal.vue'

const accountsStore = useAccountsStore()
const settings = useSettingsStore()

const showModal = ref(false)
const editingAccount = ref(null)

const form = reactive({ name: '', icon: '💵', type: 'cash', balance: 0, color: '#10b981' })

const typeLabels = { cash: '现金', debit: '储蓄卡', credit: '信用卡', electronic: '电子钱包', other: '其他' }
const iconOptions = ['💵', '💳', '📱', '💬', '🏦', '💰', '🪙', '🏧']
const colorOptions = ['#10b981', '#3b82f6', '#8b5cf6', '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#ec4899']

function openAdd() {
  editingAccount.value = null
  Object.assign(form, { name: '', icon: '💵', type: 'cash', balance: 0, color: '#10b981' })
  showModal.value = true
}

function openEdit(acc) {
  editingAccount.value = acc
  Object.assign(form, { name: acc.name, icon: acc.icon, type: acc.type, balance: acc.balance, color: acc.color })
  showModal.value = true
}

function handleSave() {
  if (!form.name.trim()) return
  if (editingAccount.value) {
    accountsStore.updateAccount(editingAccount.value.id, { ...form })
  } else {
    accountsStore.addAccount({ ...form })
  }
  showModal.value = false
}

function handleDelete() {
  if (confirm('确定删除该账户？')) {
    accountsStore.deleteAccount(editingAccount.value.id)
    showModal.value = false
  }
}
</script>

<style scoped>
.accounts-page {
  max-width: 800px;
}

.accounts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 12px;
}

.account-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 20px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.account-card:hover {
  box-shadow: var(--shadow-md);
}

.account-icon {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  flex-shrink: 0;
}

.account-info {
  flex: 1;
  min-width: 0;
}

.account-name {
  font-weight: 600;
  color: var(--text-primary);
}

.account-type {
  font-size: 0.75rem;
  color: var(--text-tertiary);
  margin-top: 2px;
}

.account-balance {
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-primary);
}

.icon-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.icon-option {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: var(--radius-md);
  font-size: 1.25rem;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all var(--transition-fast);
  background: var(--bg-tertiary);
}

.icon-option:hover {
  border-color: var(--primary-light);
}

.icon-option.selected {
  border-color: var(--primary);
  background: rgba(79, 70, 229, 0.1);
}

.color-grid {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.color-option {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  border: 3px solid transparent;
  transition: all var(--transition-fast);
}

.color-option:hover {
  transform: scale(1.1);
}

.color-option.selected {
  border-color: var(--text-primary);
  box-shadow: 0 0 0 2px var(--bg-card);
}
</style>
