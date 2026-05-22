<template>
  <div class="transactions">
    <div class="page-header">
      <h2 class="page-title">账单</h2>
    </div>

    <div class="toolbar">
      <div class="month-picker">
        <button class="btn btn-ghost btn-sm" @click="changeMonth(-1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span class="month-label" @click="resetMonth">{{ currentMonthLabel }}</span>
        <button class="btn btn-ghost btn-sm" @click="changeMonth(1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
      <div class="toolbar-actions">
        <div class="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input v-model="txnStore.searchQuery" type="text" placeholder="搜索备注..." class="search-input" />
        </div>
      </div>
    </div>

    <div class="filter-tabs">
      <span class="tab-item" :class="{ active: txnStore.filterType === 'all' }" @click="txnStore.filterType = 'all'">全部</span>
      <span class="tab-item" :class="{ active: txnStore.filterType === 'expense' }" @click="txnStore.filterType = 'expense'">支出</span>
      <span class="tab-item" :class="{ active: txnStore.filterType === 'income' }" @click="txnStore.filterType = 'income'">收入</span>
    </div>

    <div class="month-summary card" style="margin-bottom: 16px">
      <div class="card-body" style="padding: 12px 16px">
        <div class="summary-row">
          <span class="summary-item">收入 <b class="amount-income">{{ settings.currency }}{{ formatAmount(monthlyStats.income) }}</b></span>
          <span class="summary-item">支出 <b class="amount-expense">{{ settings.currency }}{{ formatAmount(monthlyStats.expense) }}</b></span>
          <span class="summary-item">结余 <b :class="monthlyStats.balance >= 0 ? 'amount-income' : 'amount-expense'">{{ settings.currency }}{{ formatAmount(monthlyStats.balance) }}</b></span>
        </div>
      </div>
    </div>

    <div v-if="groupedTransactions.length" class="groups">
      <div v-for="group in groupedTransactions" :key="group.date" class="group card" style="margin-bottom: 12px">
        <div class="group-header">
          <span class="group-date">{{ formatGroupDate(group.date) }}</span>
          <span class="group-summary">
            <span v-if="group.totalIncome" class="amount-income">+{{ settings.currency }}{{ formatAmount(group.totalIncome) }}</span>
            <span v-if="group.totalExpense" class="amount-expense">-{{ settings.currency }}{{ formatAmount(group.totalExpense) }}</span>
          </span>
        </div>
        <div class="group-items" style="padding: 0">
          <div v-for="txn in group.items" :key="txn.id" class="list-item" @click="$router.push(`/edit/${txn.id}`)">
            <div class="list-item-icon" :style="{ background: txn.categoryColor + '20' }">
              {{ txn.categoryIcon }}
            </div>
            <div class="list-item-content">
              <div class="list-item-title">{{ txn.categoryName }}</div>
              <div class="list-item-desc">{{ txn.note || txn.accountName }}</div>
            </div>
            <div class="list-item-right">
              <div class="amount" :class="txn.type === 'income' ? 'amount-income' : 'amount-expense'">
                {{ txn.type === 'income' ? '+' : '-' }}{{ settings.currency }}{{ formatAmount(txn.amount) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state card">
      <div class="empty-state-icon">📋</div>
      <div class="empty-state-text">本月暂无记录</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTransactionsStore } from '../stores/transactions'
import { useSettingsStore } from '../stores/settings'
import { formatAmount, formatDate } from '../utils/format'

const txnStore = useTransactionsStore()
const settings = useSettingsStore()

const monthlyStats = computed(() => txnStore.monthlyStats)
const groupedTransactions = computed(() => txnStore.groupedTransactions)

const currentMonthLabel = computed(() => {
  const d = txnStore.filterMonth
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})

function changeMonth(delta) {
  const d = new Date(txnStore.filterMonth)
  d.setMonth(d.getMonth() + delta)
  txnStore.filterMonth = d
}

function resetMonth() {
  txnStore.filterMonth = new Date()
}

function formatGroupDate(dateStr) {
  const d = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (d.toDateString() === today.toDateString()) return '今天'
  if (d.toDateString() === yesterday.toDateString()) return '昨天'
  return formatDate(dateStr, 'MM月DD日')
}
</script>

<style scoped>
.transactions {
  max-width: 800px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  gap: 12px;
  flex-wrap: wrap;
}

.month-picker {
  display: flex;
  align-items: center;
  gap: 4px;
}

.month-label {
  font-weight: 600;
  font-size: 0.875rem;
  color: var(--text-primary);
  min-width: 100px;
  text-align: center;
  cursor: pointer;
}

.toolbar-actions {
  flex: 1;
  max-width: 260px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  padding: 6px 12px;
  color: var(--text-tertiary);
}

.search-input {
  border: none;
  background: none;
  color: var(--text-primary);
  width: 100%;
  font-size: 0.8125rem;
}

.search-input::placeholder {
  color: var(--text-tertiary);
}

.filter-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 12px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 3px;
}

.tab-item {
  flex: 1;
  padding: 6px 12px;
  text-align: center;
  border-radius: var(--radius-sm);
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.tab-item.active {
  background: var(--bg-card);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.summary-row {
  display: flex;
  justify-content: space-around;
  font-size: 0.8125rem;
  color: var(--text-secondary);
}

.summary-item {
  display: flex;
  gap: 6px;
  align-items: center;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 16px;
  font-size: 0.8125rem;
  border-bottom: 1px solid var(--border-light);
}

.group-date {
  font-weight: 600;
  color: var(--text-primary);
}

.group-summary {
  display: flex;
  gap: 12px;
  font-size: 0.75rem;
}

@media (max-width: 480px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar-actions {
    max-width: 100%;
  }
}
</style>
