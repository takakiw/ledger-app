<template>
  <div class="dashboard">
    <div class="page-header">
      <h2 class="page-title">概览</h2>
      <p class="page-subtitle">{{ currentMonthLabel }}</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-card-label">本月收入</div>
        <div class="stat-card-value amount-income">{{ settings.currency }}{{ formatAmount(monthlyStats.income) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">本月支出</div>
        <div class="stat-card-value amount-expense">{{ settings.currency }}{{ formatAmount(monthlyStats.expense) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-card-label">本月结余</div>
        <div class="stat-card-value" :class="monthlyStats.balance >= 0 ? 'amount-income' : 'amount-expense'">
          {{ settings.currency }}{{ formatAmount(monthlyStats.balance) }}
        </div>
      </div>
    </div>

    <div v-if="budgetStatus" class="card budget-card">
      <div class="card-header">
        <span class="card-title">本月预算</span>
        <span class="badge" :class="budgetStatus.isOverBudget ? 'badge-danger' : 'badge-success'">
          {{ budgetStatus.isOverBudget ? '已超支' : '正常' }}
        </span>
      </div>
      <div class="card-body">
        <div class="budget-info">
          <span>已花 {{ settings.currency }}{{ formatAmount(budgetStatus.totalExpense) }}</span>
          <span>预算 {{ settings.currency }}{{ formatAmount(budgetStatus.totalBudget) }}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill" :class="{ 'over-budget': budgetStatus.isOverBudget }" :style="{ width: Math.min(budgetStatus.percentage, 100) + '%' }"></div>
        </div>
        <div class="budget-remaining">
          {{ budgetStatus.remaining >= 0 ? '剩余' : '超支' }} {{ settings.currency }}{{ formatAmount(Math.abs(budgetStatus.remaining)) }}
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">最近交易</span>
        <router-link to="/transactions" class="btn btn-ghost btn-sm">查看全部</router-link>
      </div>
      <div v-if="recentTransactions.length" class="card-body" style="padding: 0">
        <div v-for="txn in recentTransactions" :key="txn.id" class="list-item" @click="$router.push(`/edit/${txn.id}`)">
          <div class="list-item-icon" :style="{ background: txn.categoryColor + '20', color: txn.categoryColor }">
            {{ txn.categoryIcon }}
          </div>
          <div class="list-item-content">
            <div class="list-item-title">{{ txn.categoryName }}</div>
            <div class="list-item-desc">{{ txn.note || formatDate(txn.date, 'MM-DD HH:mm') }}</div>
          </div>
          <div class="list-item-right">
            <div class="amount" :class="txn.type === 'income' ? 'amount-income' : 'amount-expense'">
              {{ txn.type === 'income' ? '+' : '-' }}{{ settings.currency }}{{ formatAmount(txn.amount) }}
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <div class="empty-state-icon">📝</div>
        <div class="empty-state-text">还没有交易记录</div>
        <router-link to="/add" class="btn btn-primary btn-sm mt-md">记一笔</router-link>
      </div>
    </div>

    <div v-if="categoryStats.expense.length" class="card">
      <div class="card-header">
        <span class="card-title">本月支出分类</span>
        <router-link to="/statistics" class="btn btn-ghost btn-sm">详情</router-link>
      </div>
      <div class="card-body">
        <div v-for="cat in topCategories" :key="cat.categoryId" class="category-bar-item">
          <div class="category-bar-header">
            <span class="category-bar-name">{{ cat.categoryIcon }} {{ cat.categoryName }}</span>
            <span class="category-bar-amount">{{ settings.currency }}{{ formatAmount(cat.total) }}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-bar-fill" :style="{ width: (cat.total / maxCategoryAmount * 100) + '%', background: cat.categoryColor }"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTransactionsStore } from '../stores/transactions'
import { useBudgetStore } from '../stores/budget'
import { useSettingsStore } from '../stores/settings'
import { formatAmount, formatDate } from '../utils/format'

const txnStore = useTransactionsStore()
const budgetStore = useBudgetStore()
const settings = useSettingsStore()

const monthlyStats = computed(() => txnStore.monthlyStats)
const categoryStats = computed(() => txnStore.monthlyCategoryStats)
const budgetStatus = computed(() => budgetStore.getBudgetStatus(txnStore.transactions))

const currentMonthLabel = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})

const recentTransactions = computed(() => txnStore.filteredTransactions.slice(0, 5))

const topCategories = computed(() => categoryStats.value.expense.slice(0, 5))
const maxCategoryAmount = computed(() => topCategories.value[0]?.total || 1)
</script>

<style scoped>
.dashboard {
  max-width: 800px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  background: var(--bg-card);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.stat-card-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.stat-card-value {
  font-size: 1.25rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.budget-card {
  margin-bottom: 20px;
}

.budget-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.budget-remaining {
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin-top: 8px;
  text-align: right;
}

.category-bar-item {
  margin-bottom: 14px;
}

.category-bar-item:last-child {
  margin-bottom: 0;
}

.category-bar-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
  font-size: 0.8125rem;
}

.category-bar-name {
  color: var(--text-primary);
}

.category-bar-amount {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-card-value {
    font-size: 1.125rem;
  }
}
</style>
