import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref(localStorage.getItem('ledger-theme') || 'light')
  const currency = ref(localStorage.getItem('ledger-currency') || '¥')
  const currencyName = ref(localStorage.getItem('ledger-currency-name') || 'CNY')

  function setTheme(value) {
    theme.value = value
    document.documentElement.setAttribute('data-theme', value)
    localStorage.setItem('ledger-theme', value)
  }

  function setCurrency(symbol, name) {
    currency.value = symbol
    currencyName.value = name
    localStorage.setItem('ledger-currency', symbol)
    localStorage.setItem('ledger-currency-name', name)
  }

  function clearAllData() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith('ledger-'))
    keys.forEach(k => localStorage.removeItem(k))
    location.reload()
  }

  function initTheme() {
    if (theme.value === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
    } else {
      document.documentElement.setAttribute('data-theme', theme.value)
    }
  }

  return { theme, currency, currencyName, setTheme, setCurrency, clearAllData, initTheme }
})
