import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateId } from '../utils/format'

const DEFAULT_EXPENSE_CATEGORIES = [
  { id: 'food', name: '餐饮', icon: '🍜', color: '#ef4444', type: 'expense' },
  { id: 'transport', name: '交通', icon: '🚗', color: '#f59e0b', type: 'expense' },
  { id: 'shopping', name: '购物', icon: '🛒', color: '#ec4899', type: 'expense' },
  { id: 'entertainment', name: '娱乐', icon: '🎮', color: '#8b5cf6', type: 'expense' },
  { id: 'housing', name: '住房', icon: '🏠', color: '#3b82f6', type: 'expense' },
  { id: 'medical', name: '医疗', icon: '💊', color: '#10b981', type: 'expense' },
  { id: 'education', name: '教育', icon: '📚', color: '#06b6d4', type: 'expense' },
  { id: 'clothing', name: '服饰', icon: '👔', color: '#d946ef', type: 'expense' },
  { id: 'daily', name: '日用', icon: '🧴', color: '#84cc16', type: 'expense' },
  { id: 'communication', name: '通讯', icon: '📱', color: '#0ea5e9', type: 'expense' },
  { id: 'social', name: '社交', icon: '🎉', color: '#f97316', type: 'expense' },
  { id: 'pet', name: '宠物', icon: '🐾', color: '#a855f7', type: 'expense' },
  { id: 'gift', name: '礼物', icon: '🎁', color: '#e11d48', type: 'expense' },
  { id: 'travel', name: '旅行', icon: '✈️', color: '#0891b2', type: 'expense' },
  { id: 'other-expense', name: '其他', icon: '📦', color: '#6b7280', type: 'expense' }
]

const DEFAULT_INCOME_CATEGORIES = [
  { id: 'salary', name: '工资', icon: '💰', color: '#10b981', type: 'income' },
  { id: 'bonus', name: '奖金', icon: '🏆', color: '#f59e0b', type: 'income' },
  { id: 'investment', name: '投资', icon: '📈', color: '#3b82f6', type: 'income' },
  { id: 'parttime', name: '兼职', icon: '💼', color: '#8b5cf6', type: 'income' },
  { id: 'gift-in', name: '红包', icon: '🧧', color: '#ef4444', type: 'income' },
  { id: 'refund', name: '退款', icon: '↩️', color: '#06b6d4', type: 'income' },
  { id: 'other-income', name: '其他', icon: '💎', color: '#6b7280', type: 'income' }
]

export const useCategoriesStore = defineStore('categories', () => {
  const saved = localStorage.getItem('ledger-categories')
  const categories = ref(saved ? JSON.parse(saved) : [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES])

  const expenseCategories = computed(() => categories.value.filter(c => c.type === 'expense'))
  const incomeCategories = computed(() => categories.value.filter(c => c.type === 'income'))

  function save() {
    localStorage.setItem('ledger-categories', JSON.stringify(categories.value))
  }

  function addCategory(data) {
    const cat = { ...data, id: generateId() }
    categories.value.push(cat)
    save()
    return cat
  }

  function updateCategory(id, data) {
    const idx = categories.value.findIndex(c => c.id === id)
    if (idx !== -1) {
      categories.value[idx] = { ...categories.value[idx], ...data }
      save()
    }
  }

  function deleteCategory(id) {
    categories.value = categories.value.filter(c => c.id !== id)
    save()
  }

  function getCategoryById(id) {
    return categories.value.find(c => c.id === id)
  }

  function resetToDefault() {
    categories.value = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES]
    save()
  }

  return {
    categories, expenseCategories, incomeCategories,
    addCategory, updateCategory, deleteCategory, getCategoryById, resetToDefault
  }
})
