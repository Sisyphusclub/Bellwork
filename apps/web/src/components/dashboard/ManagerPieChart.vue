<script setup lang="ts">
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { CanvasRenderer } from 'echarts/renderers'
import { PieChart } from 'echarts/charts'
import { LegendComponent, TooltipComponent } from 'echarts/components'
import { use } from 'echarts/core'

use([CanvasRenderer, PieChart, LegendComponent, TooltipComponent])

const props = defineProps<{
  data: Array<{ label: string; value: number; projects: string[] }>
}>()

function buildTooltipContent(title: string, count: number, names: string[]): string {
  const visibleNames = names.slice(0, 6)
  const remaining = names.length - visibleNames.length
  const rows = visibleNames.map((name) => `<li style="margin:0;padding:0;line-height:1.6;">${name}</li>`).join('')
  const more = remaining > 0 ? `<li style="margin:0;padding:0;line-height:1.6;color:#94a3b8;">等 ${remaining} 个项目</li>` : ''

  return [
    `<div style="min-width:220px;">`,
    `<div style="font-size:13px;font-weight:700;color:#0f172a;">${title}</div>`,
    `<div style="margin-top:6px;font-size:12px;color:#64748b;">项目数：<span style="font-weight:700;color:#0f172a;">${count}</span></div>`,
    `<div style="margin-top:10px;padding-top:10px;border-top:1px solid #e2e8f0;">`,
    `<div style="margin-bottom:6px;font-size:11px;font-weight:700;letter-spacing:0.06em;color:#94a3b8;">负责项目</div>`,
    names.length
      ? `<ul style="margin:0;padding-left:16px;font-size:12px;color:#334155;">${rows}${more}</ul>`
      : `<div style="font-size:12px;color:#94a3b8;">暂无项目</div>`,
    `</div>`,
    `</div>`,
  ].join('')
}

const option = computed(() => ({
  color: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#64748b'],
  tooltip: {
    trigger: 'item',
    backgroundColor: 'rgba(255,255,255,0.96)',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    textStyle: { color: '#334155' },
    extraCssText: 'box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12); border-radius: 12px; padding: 12px 14px;',
    formatter: (params: { name: string; value: number; data: { projectNames?: string[] } }) => {
      const names = params.data.projectNames ?? []
      return buildTooltipContent(params.name, params.value, names)
    },
  },
  legend: {
    type: 'scroll',
    bottom: 0,
    icon: 'circle',
    textStyle: { color: '#64748b' },
  },
  series: [
    {
      type: 'pie',
      radius: ['42%', '70%'],
      center: ['50%', '45%'],
      data: props.data.map((item) => ({ name: item.label, value: item.value, projectNames: item.projects })),
      label: {
        color: '#334155',
        formatter: '{b}: {c}',
      },
    },
  ],
}))
</script>

<template>
  <div class="chart-card">
    <div class="chart-card__header">
      <h3>项目经理项目分布</h3>
      <p>按项目经理统计负责项目数量。</p>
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
