<template>
  <div class="heatmap">
    <div class="heatmap-weekdays">
      <span v-for="d in weekdays" :key="d">{{ d }}</span>
    </div>
    <div class="heatmap-grid">
      <div v-for="(cell, i) in cells" :key="i" class="heatmap-cell" :class="{ empty: !cell.day }" :style="{ background: cell.color }" :title="cell.title">
        <span v-if="cell.day" class="heatmap-day">{{ cell.day }}</span>
      </div>
    </div>
    <div class="heatmap-legend">
      <span class="legend-label">少</span>
      <div v-for="i in 5" :key="i" class="legend-cell" :style="{ background: legendColors[i - 1] }"></div>
      <span class="legend-label">多</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  data: { type: Object, default: () => ({}) },
  year: Number,
  month: Number
})

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const legendColors = ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39']

function getColor(value, max) {
  if (!value || value === 0) return '#ebedf0'
  if (typeof document !== 'undefined') {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
    if (isDark) {
      const ratio = Math.min(value / max, 1)
      if (ratio < 0.25) return '#1a3a2a'
      if (ratio < 0.5) return '#2d5a3e'
      if (ratio < 0.75) return '#3d8b5a'
      return '#4ade80'
    }
  }
  const ratio = Math.min(value / max, 1)
  if (ratio < 0.25) return '#9be9a8'
  if (ratio < 0.5) return '#40c463'
  if (ratio < 0.75) return '#30a14e'
  return '#216e39'
}

const cells = computed(() => {
  if (!props.year || !props.month) return []
  const daysInMonth = new Date(props.year, props.month, 0).getDate()
  const firstDay = new Date(props.year, props.month - 1, 1).getDay()
  const maxVal = Math.max(...Object.values(props.data), 1)
  const result = []
  for (let i = 0; i < firstDay; i++) {
    result.push({ day: 0, color: 'transparent', title: '' })
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const val = props.data[d] || 0
    result.push({
      day: d,
      color: getColor(val, maxVal),
      title: `${d}日: ¥${val.toFixed(2)}`
    })
  }
  return result
})
</script>

<style scoped>
.heatmap {
  width: 100%;
}

.heatmap-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
  margin-bottom: 4px;
  text-align: center;
  font-size: 0.6875rem;
  color: var(--text-tertiary);
}

.heatmap-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}

.heatmap-cell {
  aspect-ratio: 1;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  transition: transform var(--transition-fast);
  min-width: 0;
}

.heatmap-cell:not(.empty):hover {
  transform: scale(1.15);
  z-index: 1;
}

.heatmap-cell.empty {
  background: transparent !important;
}

.heatmap-day {
  font-size: 0.5625rem;
  color: var(--text-primary);
  font-weight: 500;
}

.heatmap-legend {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3px;
  margin-top: 10px;
}

.legend-cell {
  width: 14px;
  height: 14px;
  border-radius: 3px;
}

.legend-label {
  font-size: 0.625rem;
  color: var(--text-tertiary);
  margin: 0 4px;
}
</style>
