<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent])

const props = defineProps<{
  data: Array<{ label: string; value: number }>
}>()

const option = computed(() => ({
  color: ['#0099ff'],
  tooltip: {
    trigger: 'axis',
    formatter: (params: Array<{ axisValue: string; data: number }>) => {
      const first = params[0]
      return [`<strong>${first.axisValue}</strong>`, `进度：${first.data}%`].join('<br/>')
    },
  },
  grid: { left: 24, right: 24, top: 20, bottom: 72, containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: props.data.map((item) => item.label),
    axisLabel: {
      interval: 0,
      color: '#94a3b8',
      hideOverlap: true,
      formatter: (value: string) => (value.length > 10 ? `${value.slice(0, 10)}…` : value),
    },
    axisLine: { lineStyle: { color: '#cbd5e1' } },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 100,
    axisLabel: { color: '#94a3b8' },
    splitLine: { lineStyle: { color: '#e2e8f0' } },
  },
  series: [
    {
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 7,
      lineStyle: { width: 2.5 },
      itemStyle: { color: '#0099ff', borderColor: '#ffffff', borderWidth: 2 },
      areaStyle: { color: 'rgba(0, 153, 255, 0.12)' },
      data: props.data.map((item) => item.value),
    },
  ],
}))
</script>

<template>
  <div class="chart-card chart-card--wide">
    <div class="chart-card__header">
      <h3>项目进度趋势</h3>
      <p>按项目名称展示对应的进度百分比。</p>
    </div>
    <VChart class="chart-card__chart" :option="option" autoresize />
  </div>
</template>

<style scoped>
.chart-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
}

.chart-card__header h3 {
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
}

.chart-card__header p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 11px;
}

.chart-card__chart {
  height: 260px;
}

@media (min-width: 960px) {
  .chart-card {
    padding: 20px;
    border-radius: 18px;
  }

  .chart-card__header h3 {
    font-size: 15px;
  }

  .chart-card__header p {
    font-size: 12px;
  }

  .chart-card__chart {
    height: 300px;
  }
}
</style>
