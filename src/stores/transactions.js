import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateId, getMonthRange, getYearRange, groupBy, formatDate } from '../utils/format'

export const useTransactionsStore = defineStore('transactions', () => {
  const saved = localStorage.getItem('ledger-transactions')
  const transactions = ref(saved ? JSON.parse(saved) : [])
  const filterMonth = ref(new Date())
  const filterType = ref('all')
  const searchQuery = ref('')

  function save() {
    localStorage.setItem('ledger-transactions', JSON.stringify(transactions.value))
  }

  const filteredTransactions = computed(() => {
    let list = [...transactions.value]
    const { start, end } = getMonthRange(filterMonth.value)
    list = list.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
    if (filterType.value !== 'all') {
      list = list.filter(t => t.type === filterType.value)
    }
    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      list = list.filter(t =>
        t.note?.toLowerCase().includes(q) ||
        t.categoryName?.toLowerCase().includes(q)
      )
    }
    return list.sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const groupedTransactions = computed(() => {
    const groups = groupBy(filteredTransactions.value, t => formatDate(t.date, 'YYYY-MM-DD'))
    return Object.entries(groups).map(([date, items]) => ({
      date,
      items,
      totalIncome: items.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
      totalExpense: items.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    })).sort((a, b) => new Date(b.date) - new Date(a.date))
  })

  const monthlyStats = computed(() => {
    const { start, end } = getMonthRange(filterMonth.value)
    const monthTxns = transactions.value.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
    const income = monthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = monthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: income - expense, count: monthTxns.length }
  })

  const yearlyStats = computed(() => {
    const { start, end } = getYearRange(filterMonth.value)
    const yearTxns = transactions.value.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
    const income = yearTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = yearTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: income - expense, count: yearTxns.length }
  })

  const monthlyCategoryStats = computed(() => {
    const { start, end } = getMonthRange(filterMonth.value)
    const monthTxns = transactions.value.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
    const expenseByCategory = {}
    const incomeByCategory = {}
    monthTxns.forEach(t => {
      const target = t.type === 'expense' ? expenseByCategory : incomeByCategory
      if (!target[t.categoryId]) {
        target[t.categoryId] = { categoryId: t.categoryId, categoryName: t.categoryName, categoryIcon: t.categoryIcon, categoryColor: t.categoryColor, total: 0, count: 0 }
      }
      target[t.categoryId].total += t.amount
      target[t.categoryId].count++
    })
    return {
      expense: Object.values(expenseByCategory).sort((a, b) => b.total - a.total),
      income: Object.values(incomeByCategory).sort((a, b) => b.total - a.total)
    }
  })

  const monthlyTrend = computed(() => {
    const year = filterMonth.value.getFullYear()
    const months = []
    for (let m = 0; m < 12; m++) {
      const start = new Date(year, m, 1)
      const end = new Date(year, m + 1, 0, 23, 59, 59, 999)
      const monthTxns = transactions.value.filter(t => {
        const d = new Date(t.date)
        return d >= start && d <= end
      })
      months.push({
        month: m + 1,
        label: `${m + 1}月`,
        income: monthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: monthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
      })
    }
    return months
  })

  const dailyExpenseMap = computed(() => {
    const { start, end } = getMonthRange(filterMonth.value)
    const map = {}
    transactions.value.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end && t.type === 'expense'
    }).forEach(t => {
      const day = new Date(t.date).getDate()
      map[day] = (map[day] || 0) + t.amount
    })
    return map
  })

  function addTransaction(data) {
    const txn = {
      ...data,
      id: generateId(),
      amount: Number(data.amount),
      createdAt: new Date().toISOString()
    }
    transactions.value.push(txn)
    save()
    return txn
  }

  function updateTransaction(id, data) {
    const idx = transactions.value.findIndex(t => t.id === id)
    if (idx !== -1) {
      transactions.value[idx] = { ...transactions.value[idx], ...data, amount: Number(data.amount) }
      save()
    }
  }

  function deleteTransaction(id) {
    transactions.value = transactions.value.filter(t => t.id !== id)
    save()
  }

  function getTransactionById(id) {
    return transactions.value.find(t => t.id === id)
  }

  function getTransactionsByDateRange(start, end) {
    return transactions.value.filter(t => {
      const d = new Date(t.date)
      return d >= start && d <= end
    })
  }

  function importTransactions(data) {
    transactions.value = [...transactions.value, ...data]
    save()
  }

  function clearAll() {
    transactions.value = []
    save()
  }

  return {
    transactions, filterMonth, filterType, searchQuery,
    filteredTransactions, groupedTransactions, monthlyStats, yearlyStats,
    monthlyCategoryStats, monthlyTrend, dailyExpenseMap,
    addTransaction, updateTransaction, deleteTransaction, getTransactionById,
    getTransactionsByDateRange, importTransactions, clearAll, save
  }
})
