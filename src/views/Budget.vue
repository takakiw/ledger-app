<template>
  <div class="budget-page">
    <div class="page-header flex-between">
      <div>
        <h2 class="page-title">预算管理</h2>
        <p class="page-subtitle">{{ currentMonthLabel }}</p>
      </div>
      <button class="btn btn-primary btn-sm" @click="showEditModal = true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        设置预算
      </button>
    </div>

    <div v-if="budgetStatus" class="budget-overview card" style="margin-bottom: 20px">
      <div class="card-body">
        <div class="overview-header">
          <div class="overview-title">月度总预算</div>
          <div class="overview-amount">{{ settings.currency }}{{ formatAmount(budgetStatus.totalBudget) }}</div>
        </div>
        <div class="progress-section">
          <div class="progress-info">
            <span>已使用 {{ budgetStatus.percentage.toFixed(1) }}%</span>
            <span>{{ settings.currency }}{{ formatAmount(budgetStatus.totalExpense) }} / {{ settings.currency }}{{ formatAmount(budgetStatus.totalBudget) }}</span>
          </div>
          <div class="progress-bar" style="height: 12px">
            <div class="progress-bar-fill" :class="{ 'over-budget': budgetStatus.isOverBudget }" :style="{ width: Math.min(budgetStatus.percentage, 100) + '%' }"></div>
          </div>
          <div class="progress-footer">
            <span :class="budgetStatus.isOverBudget ? 'amount-expense' : 'amount-income'">
              {{ budgetStatus.remaining >= 0 ? '剩余' : '已超支' }} {{ settings.currency }}{{ formatAmount(Math.abs(budgetStatus.remaining)) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="budgetStatus && budgetStatus.categories.length" class="card" style="margin-bottom: 20px">
      <div class="card-header">
        <span class="card-title">分类预算</span>
      </div>
      <div class="card-body" style="padding: 0">
        <div v-for="cat in budgetStatus.categories" :key="cat.categoryId" class="budget-cat-item">
          <div class="budget-cat-info">
            <span class="budget-cat-name">{{ getCategoryInfo(cat.categoryId) }}</span>
            <span class="budget-cat-amounts">
              <span :class="cat.spent > cat.budget ? 'amount-expense' : ''">{{ settings.currency }}{{ formatAmount(cat.spent) }}</span>
              <span class="text-secondary"> / {{ settings.currency }}{{ formatAmount(cat.budget) }}</span>
            </span>
          </div>
          <div class="progress-bar">
            <div class="progress-bar-fill" :class="{ 'over-budget': cat.spent > cat.budget }" :style="{ width: Math.min(cat.percentage, 100) + '%' }"></div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!budgetStatus" class="empty-state card">
      <div class="empty-state-icon">📊</div>
      <div class="empty-state-text">还没有设置预算</div>
      <button class="btn btn-primary btn-sm mt-md" @click="showEditModal = true">设置预算</button>
    </div>

    <Modal :visible="showEditModal" title="设置月度预算" size="md" @close="showEditModal = false">
      <div class="form-group">
        <label class="form-label">总预算金额</label>
        <input v-model.number="editForm.total" type="number" class="form-input" placeholder="输入月度总预算" />
      </div>
      <div class="form-group">
        <label class="form-label">分类预算（可选）</label>
        <div v-for="(cb, i) in editForm.categories" :key="i" class="cat-budget-row">
          <select v-model="cb.categoryId" class="form-input" style="flex: 1">
            <option value="">选择分类</option>
            <option v-for="cat in catStore.expenseCategories" :key="cat.id" :value="cat.id">{{ cat.icon }} {{ cat.name }}</option>
          </select>
          <input v-model.number="cb.amount" type="number" class="form-input" style="width: 120px" placeholder="金额" />
          <button class="btn btn-ghost btn-sm" @click="editForm.categories.splice(i, 1)">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
        <button class="btn btn-outline btn-sm mt-sm" @click="editForm.categories.push({ categoryId: '', amount: 0 })">
          + 添加分类预算
        </button>
      </div>
      <template #footer>
        <button class="btn btn-outline" @click="showEditModal = false">取消</button>
        <button class="btn btn-primary" @click="saveBudget">保存</button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch } from 'vue'
import { useBudgetStore } from '../stores/budget'
import { useTransactionsStore } from '../stores/transactions'
import { useCategoriesStore } from '../stores/categories'
import { useSettingsStore } from '../stores/settings'
import { formatAmount } from '../utils/format'
import Modal from '../components/common/Modal.vue'

const budgetStore = useBudgetStore()
const txnStore = useTransactionsStore()
const catStore = useCategoriesStore()
const settings = useSettingsStore()

const showEditModal = ref(false)
const editForm = reactive({ total: 0, categories: [] })

const budgetStatus = computed(() => budgetStore.getBudgetStatus(txnStore.transactions))

const currentMonthLabel = computed(() => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})

watch(showEditModal, (val) => {
  if (val) {
    const existing = budgetStore.getMonthlyBudget()
    if (existing) {
      editForm.total = existing.total
      editForm.categories = existing.categories.map(c => ({ ...c }))
    } else {
      editForm.total = 0
      editForm.categories = []
    }
  }
})

function getCategoryInfo(id) {
  const cat = catStore.getCategoryById(id)
  return cat ? `${cat.icon} ${cat.name}` : id
}

function saveBudget() {
  const validCategories = editForm.categories.filter(c => c.categoryId && c.amount > 0)
  budgetStore.setMonthlyBudget(editForm.total, validCategories)
  showEditModal.value = false
}
</script>

<style scoped>
.budget-page {
  max-width: 800px;
}

.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 16px;
}

.overview-title {
  font-size: 1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.overview-amount {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.progress-section {
  margin-top: 8px;
}

.progress-info {
  display: flex;
  justify-content: space-between;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.progress-footer {
  margin-top: 8px;
  text-align: right;
  font-size: 0.8125rem;
  font-weight: 500;
}

.budget-cat-item {
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-light);
}

.budget-cat-item:last-child {
  border-bottom: none;
}

.budget-cat-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 0.875rem;
}

.budget-cat-name {
  color: var(--text-primary);
  font-weight: 500;
}

.budget-cat-amounts {
  font-variant-numeric: tabular-nums;
}

.cat-budget-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}
</style>
