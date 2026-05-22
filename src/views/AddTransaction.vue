<template>
  <div class="add-page">
    <div class="add-header">
      <button class="btn btn-ghost" @click="goBack">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </button>
      <div class="type-tabs">
        <span class="type-tab" :class="{ active: form.type === 'expense' }" @click="form.type = 'expense'">支出</span>
        <span class="type-tab" :class="{ active: form.type === 'income' }" @click="form.type = 'income'">收入</span>
      </div>
      <button v-if="isEdit" class="btn btn-ghost" style="color: var(--danger)" @click="handleDelete">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>
      </button>
      <div v-else style="width: 36px"></div>
    </div>

    <div class="amount-display">
      <span class="amount-currency">{{ settings.currency }}</span>
      <span class="amount-value" :class="{ active: form.amount > 0 }">{{ displayAmount }}</span>
    </div>

    <div class="category-grid">
      <div
        v-for="cat in currentCategories"
        :key="cat.id"
        class="category-item"
        :class="{ selected: form.categoryId === cat.id }"
        @click="selectCategory(cat)"
      >
        <span class="category-icon" :style="{ background: cat.color + '20' }">{{ cat.icon }}</span>
        <span class="category-name">{{ cat.name }}</span>
      </div>
    </div>

    <div class="form-section">
      <div class="form-row">
        <label class="form-row-label">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          日期
        </label>
        <input v-model="form.date" type="date" class="form-input-sm" />
      </div>
      <div class="form-row">
        <label class="form-row-label">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          备注
        </label>
        <input v-model="form.note" type="text" class="form-input-sm" placeholder="添加备注..." />
      </div>
      <div class="form-row">
        <label class="form-row-label">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M12 2L2 7h20L12 2z"/></svg>
          账户
        </label>
        <select v-model="form.accountId" class="form-input-sm">
          <option v-for="acc in accountsStore.accounts" :key="acc.id" :value="acc.id">{{ acc.icon }} {{ acc.name }}</option>
        </select>
      </div>
    </div>

    <NumberPad v-model="form.amount" @confirm="handleSave" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTransactionsStore } from '../stores/transactions'
import { useCategoriesStore } from '../stores/categories'
import { useAccountsStore } from '../stores/accounts'
import { useSettingsStore } from '../stores/settings'
import { formatDate } from '../utils/format'
import NumberPad from '../components/common/NumberPad.vue'

const route = useRoute()
const router = useRouter()
const txnStore = useTransactionsStore()
const catStore = useCategoriesStore()
const accountsStore = useAccountsStore()
const settings = useSettingsStore()

const isEdit = computed(() => !!route.params.id)

const form = ref({
  type: 'expense',
  amount: 0,
  categoryId: '',
  categoryName: '',
  categoryIcon: '',
  categoryColor: '',
  accountId: accountsStore.accounts[0]?.id || '',
  date: formatDate(new Date(), 'YYYY-MM-DD'),
  note: ''
})

const displayAmount = computed(() => {
  if (form.value.amount === 0) return '0.00'
  return form.value.amount.toFixed(2)
})

const currentCategories = computed(() => {
  return form.value.type === 'expense' ? catStore.expenseCategories : catStore.incomeCategories
})

onMounted(() => {
  if (isEdit.value) {
    const txn = txnStore.getTransactionById(route.params.id)
    if (txn) {
      form.value = {
        type: txn.type,
        amount: txn.amount,
        categoryId: txn.categoryId,
        categoryName: txn.categoryName,
        categoryIcon: txn.categoryIcon,
        categoryColor: txn.categoryColor,
        accountId: txn.accountId,
        date: formatDate(txn.date, 'YYYY-MM-DD'),
        note: txn.note || ''
      }
    }
  }
})

function selectCategory(cat) {
  form.value.categoryId = cat.id
  form.value.categoryName = cat.name
  form.value.categoryIcon = cat.icon
  form.value.categoryColor = cat.color
}

function handleSave(amount) {
  if (amount <= 0) return
  if (!form.value.categoryId) {
    const cat = currentCategories.value[0]
    if (cat) selectCategory(cat)
  }
  const account = accountsStore.getAccountById(form.value.accountId)
  const data = {
    ...form.value,
    amount,
    accountName: account?.name || '',
    date: new Date(form.value.date).toISOString()
  }
  if (isEdit.value) {
    txnStore.updateTransaction(route.params.id, data)
  } else {
    txnStore.addTransaction(data)
  }
  router.back()
}

function handleDelete() {
  if (confirm('确定删除这条记录吗？')) {
    txnStore.deleteTransaction(route.params.id)
    router.back()
  }
}

function goBack() {
  router.back()
}
</script>

<style scoped>
.add-page {
  display: flex;
  flex-direction: column;
  height: calc(100vh - var(--header-height));
  max-width: 600px;
  margin: 0 auto;
}

.add-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 4px;
}

.type-tabs {
  display: flex;
  gap: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-full);
  padding: 3px;
}

.type-tab {
  padding: 6px 20px;
  border-radius: var(--radius-full);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.type-tab.active {
  background: var(--bg-card);
  color: var(--primary);
  box-shadow: var(--shadow-sm);
}

.amount-display {
  text-align: center;
  padding: 12px 20px 8px;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
}

.amount-currency {
  font-size: 1.5rem;
  color: var(--text-tertiary);
  font-weight: 500;
}

.amount-value {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
  transition: color var(--transition-fast);
}

.amount-value.active {
  color: var(--text-primary);
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  padding: 8px 16px;
  overflow-y: auto;
  flex-shrink: 0;
  max-height: 200px;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 4px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.category-item:hover {
  background: var(--bg-hover);
}

.category-item.selected {
  background: var(--primary);
  background: rgba(79, 70, 229, 0.1);
}

.category-icon {
  width: 40px;
  height: 40px;
  border-radius: var(--radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
}

.category-name {
  font-size: 0.6875rem;
  color: var(--text-secondary);
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

.category-item.selected .category-name {
  color: var(--primary);
  font-weight: 500;
}

.form-section {
  padding: 12px 16px;
  flex-shrink: 0;
}

.form-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-light);
}

.form-row:last-child {
  border-bottom: none;
}

.form-row-label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8125rem;
  color: var(--text-secondary);
  min-width: 60px;
  flex-shrink: 0;
}

.form-input-sm {
  flex: 1;
  border: none;
  background: none;
  color: var(--text-primary);
  font-size: 0.875rem;
  padding: 4px 0;
}

.form-input-sm::placeholder {
  color: var(--text-tertiary);
}

select.form-input-sm {
  cursor: pointer;
}

@media (max-width: 480px) {
  .category-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
</style>
