<template>
  <div class="pie-chart-wrapper">
    <canvas ref="canvasRef"></canvas>
    <div v-if="!hasData" class="pie-empty">
      <span>暂无数据</span>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed, onUnmounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps({
  data: { type: Array, default: () => [] },
  height: { type: Number, default: 250 }
})

const canvasRef = ref(null)
let chart = null

const hasData = computed(() => props.data.some(d => d.value > 0))

function createChart() {
  if (chart) chart.destroy()
  if (!canvasRef.value) return

  const ctx = canvasRef.value.getContext('2d')
  const filtered = props.data.filter(d => d.value > 0)

  chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: filtered.map(d => d.label),
      datasets: [{
        data: filtered.map(d => d.value),
        backgroundColor: filtered.map(d => d.color),
        borderWidth: 2,
        borderColor: 'var(--bg-card)',
        hoverOffset: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '60%',
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((s, v) => s + v, 0)
              const pct = ((ctx.raw / total) * 100).toFixed(1)
              return ` ${ctx.label}: ${pct}%`
            }
          }
        }
      }
    }
  })
}

onMounted(() => { nextTick(createChart) })
onUnmounted(() => { if (chart) chart.destroy() })
watch(() => props.data, createChart, { deep: true })
</script>

<style scoped>
.pie-chart-wrapper {
  position: relative;
  width: 100%;
}

.pie-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-tertiary);
  font-size: 0.875rem;
}
</style>
