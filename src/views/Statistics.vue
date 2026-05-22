<template>
  <div class="statistics">
    <div class="page-header">
      <h2 class="page-title">统计分析</h2>
    </div>

    <div class="toolbar">
      <div class="month-picker">
        <button class="btn btn-ghost btn-sm" @click="changeMonth(-1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <span class="month-label">{{ currentMonthLabel }}</span>
        <button class="btn btn-ghost btn-sm" @click="changeMonth(1)">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
      <div class="filter-tabs">
        <span class="tab-item" :class="{ active: chartType === 'expense' }" @click="chartType = 'expense'">支出</span>
        <span class="tab-item" :class="{ active: chartType === 'income' }" @click="chartType = 'income'">收入</span>
      </div>
    </div>

    <div class="stats-summary card" style="margin-bottom: 16px">
      <div class="card-body">
        <div class="summary-grid">
          <div class="summary-item">
            <div class="summary-label">本月{{ chartType === 'expense' ? '支出' : '收入' }}</div>
            <div class="summary-value" :class="chartType === 'expense' ? 'amount-expense' : 'amount-income'">
              {{ settings.currency }}{{ formatAmount(chartType === 'expense' ? monthlyStats.expense : monthlyStats.income) }}
            </div>
          </div>
          <div class="summary-item">
            <div class="summary-label">日均</div>
            <div class="summary-value">{{ settings.currency }}{{ formatAmount(dailyAvg) }}</div>
          </div>
          <div class="summary-item">
            <div class="summary-label">笔数</div>
            <div class="summary-value">{{ currentCategoryStats.length > 0 ? currentCategoryStats.reduce((s, c) => s + c.count, 0) : 0 }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="charts-grid">
      <div class="card chart-card">
        <div class="card-header">
          <span class="card-title">分类占比</span>
        </div>
        <div class="card-body">
          <PieChart :data="pieData" :height="220" />
          <div class="legend-list">
            <div v-for="item in currentCategoryStats" :key="item.categoryId" class="legend-item">
              <span class="legend-dot" :style="{ background: item.categoryColor }"></span>
              <span class="legend-name">{{ item.categoryIcon }} {{ item.categoryName }}</span>
              <span class="legend-value">{{ settings.currency }}{{ formatAmount(item.total) }}</span>
              <span class="legend-pct">{{ getCategoryPercentage(item.total) }}%</span>
            </div>
          </div>
        </div>
      </div>

      <div class="card chart-card">
        <div class="card-header">
          <span class="card-title">月度趋势</span>
        </div>
        <div class="card-body">
          <LineChart :labels="trendLabels" :datasets="trendDatasets" :height="220" />
        </div>
      </div>

      <div class="card chart-card">
        <div class="card-header">
          <span class="card-title">每日消费热力图</span>
        </div>
        <div class="card-body">
          <CalendarHeatmap :data="dailyExpenseMap" :year="currentYear" :month="currentMonth" />
        </div>
      </div>
    </div>

    <div class="card" style="margin-top: 16px">
      <div class="card-header">
        <span class="card-title">年度概览</span>
      </div>
      <div class="card-body">
        <div class="yearly-stats">
          <div class="yearly-item">
            <span class="yearly-label">年收入</span>
            <span class="yearly-value amount-income">{{ settings.currency }}{{ formatAmount(yearlyStats.income) }}</span>
          </div>
          <div class="yearly-item">
            <span class="yearly-label">年支出</span>
            <span class="yearly-value amount-expense">{{ settings.currency }}{{ formatAmount(yearlyStats.expense) }}</span>
          </div>
          <div class="yearly-item">
            <span class="yearly-label">年结余</span>
            <span class="yearly-value" :class="yearlyStats.balance >= 0 ? 'amount-income' : 'amount-expense'">
              {{ settings.currency }}{{ formatAmount(yearlyStats.balance) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useTransactionsStore } from '../stores/transactions'
import { useSettingsStore } from '../stores/settings'
import { formatAmount, getDaysInMonth } from '../utils/format'
import PieChart from '../components/charts/PieChart.vue'
import LineChart from '../components/charts/LineChart.vue'
import CalendarHeatmap from '../components/charts/CalendarHeatmap.vue'

const txnStore = useTransactionsStore()
const settings = useSettingsStore()

const chartType = ref('expense')

const monthlyStats = computed(() => txnStore.monthlyStats)
const yearlyStats = computed(() => txnStore.yearlyStats)
const currentCategoryStats = computed(() => {
  return chartType.value === 'expense' ? txnStore.monthlyCategoryStats.expense : txnStore.monthlyCategoryStats.income
})

const currentMonthLabel = computed(() => {
  const d = txnStore.filterMonth
  return `${d.getFullYear()}年${d.getMonth() + 1}月`
})

const currentYear = computed(() => txnStore.filterMonth.getFullYear())
const currentMonth = computed(() => txnStore.filterMonth.getMonth() + 1)

const dailyExpenseMap = computed(() => txnStore.dailyExpenseMap)

const dailyAvg = computed(() => {
  const total = chartType.value === 'expense' ? monthlyStats.value.expense : monthlyStats.value.income
  const days = new Date().getDate()
  return days > 0 ? total / days : 0
})

const pieData = computed(() => {
  return currentCategoryStats.value.map(c => ({
    label: c.categoryName,
    value: c.total,
    color: c.categoryColor
  }))
})

const trendLabels = computed(() => txnStore.monthlyTrend.map(m => m.label))
const trendDatasets = computed(() => [
  { label: '收入', data: txnStore.monthlyTrend.map(m => m.income), color: '#10b981' },
  { label: '支出', data: txnStore.monthlyTrend.map(m => m.expense), color: '#ef4444' }
])

function getCategoryPercentage(amount) {
  const total = currentCategoryStats.value.reduce((s, c) => s + c.total, 0)
  return total > 0 ? ((amount / total) * 100).toFixed(1) : '0.0'
}

function changeMonth(delta) {
  const d = new Date(txnStore.filterMonth)
  d.setMonth(d.getMonth() + delta)
  txnStore.filterMonth = d
}
</script>

<style scoped>
.statistics {
  max-width: 900px;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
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
}

.filter-tabs {
  display: flex;
  gap: 4px;
  background: var(--bg-tertiary);
  border-radius: var(--radius-md);
  padding: 3px;
}

.tab-item {
  padding: 6px 16px;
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

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  text-align: center;
}

.summary-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.summary-value {
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.chart-card {
  min-height: 0;
}

.legend-list {
  margin-top: 16px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 0.8125rem;
}

.legend-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}

.legend-name {
  flex: 1;
  color: var(--text-primary);
}

.legend-value {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.legend-pct {
  color: var(--text-tertiary);
  min-width: 40px;
  text-align: right;
}

.yearly-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  text-align: center;
}

.yearly-label {
  font-size: 0.75rem;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.yearly-value {
  font-size: 1.125rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 768px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .summary-grid,
  .yearly-stats {
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
  }
}
</style>
