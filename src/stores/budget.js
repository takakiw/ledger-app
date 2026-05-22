import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getMonthRange } from '../utils/format'

export const useBudgetStore = defineStore('budget', () => {
  const saved = localStorage.getItem('ledger-budget')
  const budgets = ref(saved ? JSON.parse(saved) : [])

  function save() {
    localStorage.setItem('ledger-budget', JSON.stringify(budgets.value))
  }

  function getMonthlyBudget(date = new Date()) {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return budgets.value.find(b => b.month === key)
  }

  function setMonthlyBudget(totalBudget, categoryBudgets = [], date = new Date()) {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    const idx = budgets.value.findIndex(b => b.month === key)
    const budget = { month: key, total: Number(totalBudget), categories: categoryBudgets }
    if (idx !== -1) {
      budgets.value[idx] = budget
    } else {
      budgets.value.push(budget)
    }
    save()
  }

  function getBudgetStatus(transactions, date = new Date()) {
    const budget = getMonthlyBudget(date)
    if (!budget) return null
    const { start, end } = getMonthRange(date)
    const monthExpenses = transactions.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end && t.type === 'expense'
    })
    const totalExpense = monthExpenses.reduce((s, t) => s + t.amount, 0)
    const categoryExpenses = {}
    monthExpenses.forEach(t => {
      categoryExpenses[t.categoryId] = (categoryExpenses[t.categoryId] || 0) + t.amount
    })
    const categoryStatus = budget.categories.map(cb => ({
      categoryId: cb.categoryId,
      budget: cb.amount,
      spent: categoryExpenses[cb.categoryId] || 0,
      percentage: cb.amount > 0 ? Math.min(100, ((categoryExpenses[cb.categoryId] || 0) / cb.amount) * 100) : 0
    }))
    return {
      totalBudget: budget.total,
      totalExpense,
      percentage: budget.total > 0 ? Math.min(100, (totalExpense / budget.total) * 100) : 0,
      remaining: budget.total - totalExpense,
      isOverBudget: totalExpense > budget.total,
      categories: categoryStatus
    }
  }

  function deleteBudget(date = new Date()) {
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    budgets.value = budgets.value.filter(b => b.month !== key)
    save()
  }

  return { budgets, getMonthlyBudget, setMonthlyBudget, getBudgetStatus, deleteBudget }
})
