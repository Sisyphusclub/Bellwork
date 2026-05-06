<script setup lang="ts">
import { Delete, Edit, View } from '@element-plus/icons-vue'
import { computed, ref, watch } from 'vue'
import type { Project } from '../../utils/project-system'

const props = withDefaults(defineProps<{
  items: Project[]
  loading?: boolean
  showSelection?: boolean
  showRowDeleteAction?: boolean
  showBulkDeleteAction?: boolean
}>(), {
  showSelection: true,
  showRowDeleteAction: true,
  showBulkDeleteAction: true,
})

const emit = defineEmits<{
  (event: 'view', projectId: string): void
  (event: 'edit', projectId: string): void
  (event: 'delete', projectId: string): void
  (event: 'delete-selected', projectIds: string[]): void
  (event: 'selection-change', projectIds: string[]): void
}>()

const selectedIds = ref<string[]>([])
const displayItems = computed(() =>
  props.items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => priorityRank(a.item.priority) - priorityRank(b.item.priority) || a.index - b.index)
    .map(({ item }) => item),
)
const itemIds = computed(() => displayItems.value.map((item) => item.id))
const visibleSelectedIds = computed(() => {
  const visibleIds = new Set(itemIds.value)
  return selectedIds.value.filter((id) => visibleIds.has(id))
})
const selectedCount = computed(() => visibleSelectedIds.value.length)
const allSelected = computed(() => props.items.length > 0 && selectedCount.value === props.items.length)
const isIndeterminate = computed(() => selectedCount.value > 0 && !allSelected.value)
const actionColumnWidth = computed(() => (props.showRowDeleteAction ? 148 : 104))

function priorityColor(priority: Project['priority']): string {
  if (priority === '高') return '#ef4444'
  if (priority === '中') return '#f59e0b'
  return '#10b981'
}

function priorityRank(priority: Project['priority']): number {
  if (priority === '高') return 0
  if (priority === '中') return 1
  return 2
}

function statusColor(status: Project['status']): string {
  if (status === '进行中') return '#0099ff'
  if (status === '已完成') return '#10b981'
  return '#94a3b8'
}

function isSelected(projectId: string): boolean {
  return selectedIds.value.includes(projectId)
}

function updateSelectedIds(projectIds: string[]) {
  const visibleIds = new Set(itemIds.value)
  selectedIds.value = projectIds.filter((id) => visibleIds.has(id))
  emit('selection-change', selectedIds.value)
}

function toggleSelection(projectId: string, value: unknown) {
  const shouldSelect = value === true

  if (shouldSelect && !selectedIds.value.includes(projectId)) {
    updateSelectedIds([...selectedIds.value, projectId])
    return
  }

  if (!shouldSelect) {
    updateSelectedIds(selectedIds.value.filter((id) => id !== projectId))
  }
}

function toggleAll(value: unknown) {
  updateSelectedIds(value === true ? [...itemIds.value] : [])
}

function deleteSelected() {
  if (visibleSelectedIds.value.length === 0) {
    return
  }

  emit('delete-selected', visibleSelectedIds.value)
}

watch(itemIds, (ids) => {
  const visibleIds = new Set(ids)
  updateSelectedIds(selectedIds.value.filter((id) => visibleIds.has(id)))
})
</script>

<template>
  <section class="project-list">
    <div v-if="!props.loading && props.items.length === 0" class="project-list__empty">
      <el-empty description="当前暂无项目数据。" />
    </div>

    <div v-else class="project-list__mobile-shell">
      <div v-if="props.showSelection" class="project-list__selection-bar">
        <el-checkbox :model-value="allSelected" :indeterminate="isIndeterminate" @change="toggleAll">全选</el-checkbox>
        <div class="project-list__selection-actions">
          <span>已选 {{ selectedCount }} 项</span>
          <el-button v-if="props.showBulkDeleteAction" type="danger" plain :icon="Delete" :disabled="selectedCount === 0" @click="deleteSelected">一键删除</el-button>
        </div>
      </div>

      <div class="project-list__mobile">
        <article
          v-for="item in displayItems"
          :key="item.id"
          class="project-card"
          :style="{ '--priority-color': priorityColor(item.priority), '--status-color': statusColor(item.status) }"
        >
          <div class="project-card__header">
            <div class="project-card__title-wrap">
              <el-checkbox
                v-if="props.showSelection"
                class="project-card__select"
                :model-value="isSelected(item.id)"
                :aria-label="`选择项目 ${item.name}`"
                @change="toggleSelection(item.id, $event)"
              />
              <div>
                <h4>{{ item.name }}</h4>
                <p>{{ item.status }} · {{ item.endDate }}</p>
              </div>
            </div>

            <div class="project-card__actions">
              <el-button text circle :icon="View" aria-label="查看项目" @click="emit('view', item.id)" />
              <el-button text circle :icon="Edit" aria-label="编辑项目" @click="emit('edit', item.id)" />
              <el-button v-if="props.showRowDeleteAction" text circle :icon="Delete" aria-label="删除项目" @click="emit('delete', item.id)" />
            </div>
          </div>

          <div class="project-card__status-row">
            <span class="project-card__priority-chip" :style="{ '--priority-color': priorityColor(item.priority) }">{{ item.priority }}</span>
            <span class="project-card__status-chip">
              <span class="project-card__status-dot"></span>
              {{ item.status }}
            </span>
          </div>

          <div class="project-card__progress-wrap">
            <div class="project-card__progress-head">
              <span>进度</span>
              <strong>{{ item.progress }}%</strong>
            </div>
            <div class="project-card__progress-track">
              <div class="project-card__progress-fill" :style="{ width: `${item.progress}%` }"></div>
            </div>
          </div>

          <div class="project-card__meta">
            <div>
              <span>项目经理</span>
              <strong>{{ item.manager }}</strong>
            </div>
            <div>
              <span>预计结束时间</span>
              <strong>{{ item.endDate }}</strong>
            </div>
          </div>
        </article>
      </div>
    </div>

    <div v-if="props.items.length > 0" class="project-list__desktop">
      <el-table
        class="project-list__table"
        :class="{ 'project-list__table--no-selection': !props.showSelection }"
        :data="displayItems"
        :loading="props.loading"
      >
        <el-table-column v-if="props.showSelection" width="58" align="center">
          <template #header>
            <el-checkbox
              :model-value="allSelected"
              :indeterminate="isIndeterminate"
              aria-label="全选项目"
              @change="toggleAll"
            />
          </template>
          <template #default="{ row }">
            <el-checkbox
              :model-value="isSelected(row.id)"
              :aria-label="`选择项目 ${row.name}`"
              @change="toggleSelection(row.id, $event)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="项目基本信息" min-width="300">
          <template #default="{ row }">
            <div class="project-list__desktop-project">
              <div class="project-list__desktop-title">{{ row.name }}</div>
              <div class="project-list__desktop-subtitle">ID: {{ row.id }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="manager" label="负责人" min-width="120" align="center">
          <template #default="{ row }">
            <span class="project-list__manager-name">{{ row.manager }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" min-width="110">
          <template #default="{ row }">
            <span class="project-list__priority-chip" :style="{ '--priority-color': priorityColor(row.priority) }">{{ row.priority }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="执行状态" min-width="130">
          <template #default="{ row }">
            <span class="project-list__status-inline" :style="{ '--status-color': statusColor(row.status) }">
              <span class="project-list__status-inline-dot"></span>
              {{ row.status }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="progress" label="项目进度" min-width="190">
          <template #default="{ row }">
            <div class="project-list__table-progress-wrap">
              <div class="project-list__table-progress-head">
                <span>进度</span>
                <strong>{{ row.progress }}%</strong>
              </div>
              <div class="project-list__table-progress-track">
                <div class="project-list__table-progress-fill" :style="{ width: `${row.progress}%` }"></div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="endDate" label="预计结束时间" min-width="150" />
        <el-table-column label="操作" fixed="right" :width="actionColumnWidth" align="right">
          <template #default="{ row }">
            <div class="project-list__table-actions">
              <el-button text circle :icon="View" aria-label="查看项目" @click="emit('view', row.id)" />
              <el-button text circle :icon="Edit" aria-label="编辑项目" @click="emit('edit', row.id)" />
              <el-button v-if="props.showRowDeleteAction" text circle :icon="Delete" aria-label="删除项目" @click="emit('delete', row.id)" />
            </div>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="props.showSelection" class="project-list__footer">
        <div class="project-list__footer-summary">
          <span class="project-list__footer-total">共 {{ props.items.length }} 个项目</span>
          <span class="project-list__footer-selected">已选 {{ selectedCount }} 项</span>
        </div>
        <el-button v-if="props.showBulkDeleteAction" type="danger" plain :icon="Delete" :disabled="selectedCount === 0" @click="deleteSelected">一键删除</el-button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.project-list__mobile-shell {
  display: grid;
  gap: 12px;
}

.project-list__mobile {
  display: grid;
  gap: 12px;
}

.project-list__selection-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 14px;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
}

.project-list__selection-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 12px;
}

.project-list__selection-actions :deep(.el-button) {
  height: 30px;
  padding: 0 10px;
}

.project-card {
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-left: 2px solid var(--priority-color);
  border-radius: 16px;
  background: #fff;
}

.project-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.project-card__title-wrap {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.project-card__title-wrap > div {
  min-width: 0;
}

.project-card__title-wrap h4 {
  color: #0f172a;
  font-size: 15px;
  line-height: 1.35;
}

.project-card__title-wrap p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 11px;
}

.project-card__select {
  flex: 0 0 auto;
  padding-top: 1px;
}

.project-card__actions {
  display: flex;
  align-items: center;
  gap: 2px;
}

.project-card__status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 14px;
}

.project-card__priority-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--priority-color) 10%, white);
  color: var(--priority-color);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.project-card__status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--status-color);
  font-size: 11px;
  font-weight: 600;
}

.project-card__status-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--status-color);
}

.project-card__progress-wrap {
  margin-top: 14px;
}

.project-card__progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.project-card__progress-head span {
  color: #94a3b8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.project-card__progress-head strong {
  color: #0f172a;
  font-size: 12px;
}

.project-card__progress-track {
  height: 5px;
  width: 100%;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.project-card__progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #0099ff;
  box-shadow: 0 0 8px rgba(0, 153, 255, 0.25);
}

.project-card__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.project-card__meta span {
  display: block;
  color: #94a3b8;
  font-size: 10px;
}

.project-card__meta strong {
  display: block;
  margin-top: 6px;
  color: #334155;
  font-size: 12px;
  line-height: 1.4;
}

.project-list__desktop,
.project-list__mobile-shell {
  display: none;
}

.project-list__empty {
  margin: 0;
  padding: 24px 20px;
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
}

.project-list__table :deep(.el-table),
.project-list__table :deep(.el-table__inner-wrapper) {
  border: none;
}

.project-list__table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.project-list__table :deep(th.el-table__cell) {
  padding-top: 14px;
  padding-bottom: 14px;
  background: rgba(248, 250, 252, 0.5);
  color: #94a3b8;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.project-list__table :deep(td.el-table__cell),
.project-list__table :deep(th.el-table__cell) {
  border-right: none;
  border-left: none;
  border-bottom-color: #f8fafc;
}

.project-list__table :deep(th.el-table__cell .cell),
.project-list__table :deep(td.el-table__cell .cell) {
  padding-left: 18px;
  padding-right: 18px;
}

.project-list__table :deep(th.el-table__cell:first-child .cell),
.project-list__table :deep(td.el-table__cell:first-child .cell) {
  padding-left: 12px;
  padding-right: 8px;
}

.project-list__table :deep(th.el-table__cell:nth-child(2) .cell),
.project-list__table :deep(td.el-table__cell:nth-child(2) .cell) {
  padding-left: 24px;
}

.project-list__table--no-selection :deep(th.el-table__cell:first-child .cell),
.project-list__table--no-selection :deep(td.el-table__cell:first-child .cell) {
  padding-left: 24px;
  padding-right: 18px;
}

.project-list__table :deep(th.el-table__cell:last-child .cell),
.project-list__table :deep(td.el-table__cell:last-child .cell) {
  padding-right: 24px;
}

.project-list__table :deep(td.el-table__cell) {
  padding-top: 18px;
  padding-bottom: 18px;
}

.project-list__table :deep(.el-table__row:hover > td.el-table__cell) {
  background: rgba(0, 153, 255, 0.03);
}

.project-list__desktop-project {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  gap: 3px;
  min-height: 42px;
}

.project-list__desktop-title {
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.35;
}

.project-list__desktop-subtitle {
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.2;
}

.project-list__manager-name {
  color: #334155;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
}

.project-list__priority-chip {
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--priority-color) 10%, white);
  color: var(--priority-color);
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.project-list__status-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--status-color);
  font-size: 12px;
  font-weight: 600;
}

.project-list__status-inline-dot {
  width: 6px;
  height: 6px;
  border-radius: 999px;
  background: var(--status-color);
}

.project-list__table-progress-wrap {
  width: 132px;
}

.project-list__table-progress-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.project-list__table-progress-head span {
  color: #94a3b8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.project-list__table-progress-head strong {
  color: #0f172a;
  font-size: 12px;
}

.project-list__table-progress-track {
  height: 4px;
  width: 100%;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.project-list__table-progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #0099ff;
  box-shadow: 0 0 8px rgba(0, 153, 255, 0.35);
}

.project-list__table-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  opacity: 1;
}

.project-list__table-actions :deep(.el-button) {
  color: #64748b;
  background: #f8fafc;
  border-radius: 8px;
}

.project-list__table-actions :deep(.el-button:hover) {
  color: #0099ff;
  background: #eff6ff;
}

.project-list__table-actions :deep(.el-button:last-child:hover) {
  color: #ef4444;
  background: #fff1f2;
}

.project-list__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 24px 14px;
  border-top: 1px solid #f8fafc;
  background: rgba(248, 250, 252, 0.15);
}

.project-list__footer-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.project-list__footer-total {
  color: #94a3b8;
  font-size: 12px;
}

.project-list__footer-selected {
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
}

@media (min-width: 960px) {
  .project-list__mobile-shell {
    display: none;
  }

  .project-list__desktop {
    display: block;
  }
}

@media (max-width: 959px) {
  .project-list__mobile-shell {
    display: grid;
  }
}
</style>
