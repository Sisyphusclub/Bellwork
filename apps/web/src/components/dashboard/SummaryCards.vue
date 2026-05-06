<script setup lang="ts">
const props = defineProps<{
  summary: {
    total: number
    inProgress: number
    completed: number
    highPriority: number
  }
}>()

const cards = [
  { label: '总项目数', value: () => props.summary.total, tone: '' },
  { label: '进行中项目数', value: () => props.summary.inProgress, tone: 'summary-card__value--brand' },
  { label: '已完成项目数', value: () => props.summary.completed, tone: 'summary-card__value--success' },
  { label: '高优先级项目数', value: () => props.summary.highPriority, tone: 'summary-card__value--warning' },
]
</script>

<template>
  <section class="summary-cards">
    <article v-for="card in cards" :key="card.label" class="summary-card">
      <span class="summary-card__label">{{ card.label }}</span>
      <strong class="summary-card__value" :class="card.tone">{{ card.value() }}</strong>
    </article>
  </section>
</template>

<style scoped>
.summary-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
}

.summary-card__label {
  display: block;
  color: #94a3b8;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.summary-card__value {
  display: block;
  margin-top: 14px;
  color: #0f172a;
  font-size: 28px;
  line-height: 1;
}

.summary-card__value--brand {
  color: #0099ff;
}

.summary-card__value--success {
  color: #10b981;
}

.summary-card__value--warning {
  color: #f59e0b;
}

@media (min-width: 960px) {
  .summary-cards {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 20px;
  }

  .summary-card {
    padding: 20px;
    border-radius: 18px;
  }

  .summary-card__label {
    font-size: 12px;
  }

  .summary-card__value {
    margin-top: 16px;
    font-size: 34px;
  }
}
</style>
