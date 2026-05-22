<template>
  <div class="numpad">
    <div class="numpad-display">
      <span class="numpad-currency">{{ currency }}</span>
      <span class="numpad-value" :class="{ 'has-value': displayValue !== '0' }">{{ displayValue }}</span>
    </div>
    <div class="numpad-keys">
      <button v-for="key in keys" :key="key" class="numpad-key" :class="{ action: isAction(key) }" @click="handleKey(key)">
        {{ key }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useSettingsStore } from '../../stores/settings'

const props = defineProps({
  modelValue: { type: [Number, String], default: 0 }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const settings = useSettingsStore()
const currency = computed(() => settings.currency)
const displayValue = ref(String(props.modelValue) || '0')
const hasDecimal = computed(() => displayValue.value.includes('.'))
const keys = ['7', '8', '9', '退格', '4', '5', '6', '+', '1', '2', '3', '-', '.', '0', '完成']

watch(() => props.modelValue, (val) => {
  displayValue.value = String(val) || '0'
})

function isAction(key) {
  return ['退格', '+', '-', '完成'].includes(key)
}

function handleKey(key) {
  if (key === '退格') {
    if (displayValue.value.length > 1) {
      displayValue.value = displayValue.value.slice(0, -1)
    } else {
      displayValue.value = '0'
    }
  } else if (key === '完成') {
    emit('confirm', parseFloat(displayValue.value) || 0)
  } else if (key === '+' || key === '-') {
    // Simple expression handling
    if (!['+', '-', '.'].includes(displayValue.value.slice(-1))) {
      displayValue.value += key
    }
  } else if (key === '.') {
    // Only allow one decimal point in current number
    const parts = displayValue.value.split(/[+\-]/)
    const lastPart = parts[parts.length - 1]
    if (!lastPart.includes('.')) {
      displayValue.value += '.'
    }
  } else {
    // Number key
    if (displayValue.value === '0') {
      displayValue.value = key
    } else {
      displayValue.value += key
    }
  }
  // Emit the numeric value
  const numVal = evaluateExpression(displayValue.value)
  emit('update:modelValue', numVal)
}

function evaluateExpression(expr) {
  try {
    // Simple safe evaluation for basic arithmetic
    const sanitized = expr.replace(/[^0-9+\-*.]/g, '')
    if (!sanitized) return 0
    // Evaluate simple expressions
    const result = Function(`"use strict"; return (${sanitized})`)()
    return isFinite(result) ? Math.round(result * 100) / 100 : 0
  } catch {
    return 0
  }
}
</script>

<style scoped>
.numpad {
  background: var(--bg-card);
  border-top: 1px solid var(--border-light);
}

.numpad-display {
  padding: 16px 20px;
  text-align: right;
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 4px;
  min-height: 60px;
}

.numpad-currency {
  font-size: 1.25rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.numpad-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--text-tertiary);
  font-variant-numeric: tabular-nums;
  transition: color var(--transition-fast);
}

.numpad-value.has-value {
  color: var(--text-primary);
}

.numpad-keys {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--border-light);
  border-top: 1px solid var(--border-light);
}

.numpad-key {
  background: var(--bg-card);
  padding: 16px;
  font-size: 1.25rem;
  font-weight: 500;
  color: var(--text-primary);
  transition: background var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.numpad-key:active {
  background: var(--bg-hover);
}

.numpad-key.action {
  background: var(--bg-tertiary);
  color: var(--primary);
  font-weight: 600;
}

.numpad-key.action:last-child {
  background: var(--primary);
  color: white;
}
</style>
