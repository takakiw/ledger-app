import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateId } from '../utils/format'

const DEFAULT_ACCOUNTS = [
  { id: 'cash', name: '现金', icon: '💵', type: 'cash', balance: 0, color: '#10b981' },
  { id: 'debit', name: '银行卡', icon: '💳', type: 'debit', balance: 0, color: '#3b82f6' },
  { id: 'credit', name: '信用卡', icon: '💳', type: 'credit', balance: 0, color: '#8b5cf6' },
  { id: 'alipay', name: '支付宝', icon: '📱', type: 'electronic', balance: 0, color: '#0ea5e9' },
  { id: 'wechat', name: '微信', icon: '💬', type: 'electronic', balance: 0, color: '#22c55e' }
]

export const useAccountsStore = defineStore('accounts', () => {
  const saved = localStorage.getItem('ledger-accounts')
  const accounts = ref(saved ? JSON.parse(saved) : DEFAULT_ACCOUNTS)

  const totalBalance = computed(() => accounts.value.reduce((sum, a) => sum + a.balance, 0))

  function save() {
    localStorage.setItem('ledger-accounts', JSON.stringify(accounts.value))
  }

  function addAccount(data) {
    const acc = { ...data, id: generateId(), balance: Number(data.balance) || 0 }
    accounts.value.push(acc)
    save()
    return acc
  }

  function updateAccount(id, data) {
    const idx = accounts.value.findIndex(a => a.id === id)
    if (idx !== -1) {
      accounts.value[idx] = { ...accounts.value[idx], ...data }
      save()
    }
  }

  function deleteAccount(id) {
    accounts.value = accounts.value.filter(a => a.id !== id)
    save()
  }

  function getAccountById(id) {
    return accounts.value.find(a => a.id === id)
  }

  function updateBalance(accountId, amount, isIncome) {
    const acc = accounts.value.find(a => a.id === accountId)
    if (acc) {
      acc.balance += isIncome ? amount : -amount
      save()
    }
  }

  function recalculateFromTransactions(transactions) {
    accounts.value.forEach(acc => {
      acc.balance = 0
    })
    transactions.forEach(t => {
      const acc = accounts.value.find(a => a.id === t.accountId)
      if (acc) {
        acc.balance += t.type === 'income' ? t.amount : -t.amount
      }
    })
    save()
  }

  function resetToDefault() {
    accounts.value = DEFAULT_ACCOUNTS.map(a => ({ ...a, balance: 0 }))
    save()
  }

  return {
    accounts, totalBalance,
    addAccount, updateAccount, deleteAccount, getAccountById,
    updateBalance, recalculateFromTransactions, resetToDefault
  }
})
