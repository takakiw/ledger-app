<template>
  <div class="line-chart-wrapper">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onUnmounted, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

const props = defineProps({
  labels: { type: Array, default: () => [] },
  datasets: { type: Array, default: () => [] },
  height: { type: Number, default: 250 }
})

const canvasRef = ref(null)
let chart = null

function createChart() {
  if (chart) chart.destroy()
  if (!canvasRef.value) return

  const ctx = canvasRef.value.getContext('2d')

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: props.labels,
      datasets: props.datasets.map(ds => ({
        label: ds.label,
        data: ds.data,
        borderColor: ds.color,
        backgroundColor: ds.color + '20',
        borderWidth: 2,
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: ds.color
      }))
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { intersect: false, mode: 'index' },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: '#9ca3af', font: { size: 11 } }
        },
        y: {
          grid: { color: 'rgba(156,163,175,0.15)' },
          ticks: {
            color: '#9ca3af',
            font: { size: 11 },
            callback: (v) => v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v
          }
        }
      },
      plugins: {
        legend: {
          display: props.datasets.length > 1,
          position: 'top',
          labels: { usePointStyle: true, padding: 16, color: '#6b7280', font: { size: 12 } }
        },
        tooltip: {
          backgroundColor: 'rgba(0,0,0,0.8)',
          titleColor: '#fff',
          bodyColor: '#fff',
          padding: 10,
          cornerRadius: 8
        }
      }
    }
  })
}

onMounted(() => { nextTick(createChart) })
onUnmounted(() => { if (chart) chart.destroy() })
watch([() => props.labels, () => props.datasets], createChart, { deep: true })
</script>

<style scoped>
.line-chart-wrapper {
  position: relative;
  width: 100%;
}
</style>
