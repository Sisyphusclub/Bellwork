<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import type { EmployeeWorkloadItem, ProjectAssignmentRole } from '@project-management/contracts'
import AppShell from '../../components/layout/AppShell.vue'
import { getDashboardSummary } from '../../api/projects'

type WorkloadRole = Extract<ProjectAssignmentRole, 'project_manager' | 'software_participant'>

type RoleWorkloadRow = {
  userId: string
  label: string
  projectCount: number
  projectNames: string[]
}

type WorkloadSection = {
  key: string
  title: string
  description: string
  personLabel: string
  countLabel: string
  emptyText: string
  rows: RoleWorkloadRow[]
  topRows: RoleWorkloadRow[]
  maxProjectCount: number
}

const loading = ref(false)
const workloads = ref<EmployeeWorkloadItem[]>([])

function roleProjectNames(item: EmployeeWorkloadItem, role: WorkloadRole): string[] {
  return item.roleProjectNames?.[role] ?? []
}

function buildRoleRows(role: WorkloadRole): RoleWorkloadRow[] {
  return workloads.value
    .map((item) => ({
      userId: item.userId,
      label: item.label,
      projectCount: item.roleCounts[role] ?? 0,
      projectNames: roleProjectNames(item, role),
    }))
    .filter((item) => item.projectCount > 0)
    .sort((a, b) => b.projectCount - a.projectCount || a.label.localeCompare(b.label, 'zh-Hans-CN'))
}

function isProjectManager(item: EmployeeWorkloadItem): boolean {
  return (item.roleCounts.project_manager ?? 0) > 0
}

const managerWorkloads = computed(() => buildRoleRows('project_manager'))
const employeeWorkloads = computed(() =>
  buildRoleRows('software_participant').filter((row) => {
    const workload = workloads.value.find((item) => item.userId === row.userId)
    return workload ? !isProjectManager(workload) : true
  }),
)
const managerProjectLinks = computed(() => managerWorkloads.value.reduce((sum, item) => sum + item.projectCount, 0))
const employeeProjectLinks = computed(() => employeeWorkloads.value.reduce((sum, item) => sum + item.projectCount, 0))
const busiestManager = computed(() => managerWorkloads.value[0] ?? null)
const busiestEmployee = computed(() => employeeWorkloads.value[0] ?? null)

const workloadSections = computed<WorkloadSection[]>(() => [
  {
    key: 'manager',
    title: '项目经理负载',
    description: '只统计 Excel 中“软件项目经理”或“项目经理”对应的负责项目。',
    personLabel: '项目经理',
    countLabel: '负责项目数',
    emptyText: '暂无项目经理负载数据。',
    rows: managerWorkloads.value,
    topRows: managerWorkloads.value.slice(0, 6),
    maxProjectCount: Math.max(...managerWorkloads.value.map((item) => item.projectCount), 0),
  },
  {
    key: 'employee',
    title: '员工负载',
    description: '只统计 Excel 中“软件研发”导入后的参与开发项目，并排除项目经理。',
    personLabel: '员工',
    countLabel: '参与项目数',
    emptyText: '暂无员工负载数据。',
    rows: employeeWorkloads.value,
    topRows: employeeWorkloads.value.slice(0, 6),
    maxProjectCount: Math.max(...employeeWorkloads.value.map((item) => item.projectCount), 0),
  },
])

function barWidth(projectCount: number, maxProjectCount: number): string {
  if (maxProjectCount === 0) {
    return '0%'
  }

  return `${Math.max(8, Math.round((projectCount / maxProjectCount) * 100))}%`
}

function visibleProjectNames(row: RoleWorkloadRow): string[] {
  return row.projectNames.slice(0, 3)
}

function hiddenProjectCount(row: RoleWorkloadRow): number {
  return Math.max(0, row.projectNames.length - visibleProjectNames(row).length)
}

async function loadWorkloads() {
  loading.value = true
  try {
    const summary = await getDashboardSummary({ page: 1, pageSize: 1 })
    workloads.value = summary.employeeWorkloads
  } catch {
    ElMessage.error('员工项目负载加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadWorkloads()
})
</script>

<template>
  <AppShell>
    <section class="workload-page__header">
      <div>
        <span class="workload-page__eyebrow">员工负载</span>
        <h2>员工项目负载</h2>
        <p>项目经理与软件研发员工分开统计，避免同一人员的不同角色负载混在一起。</p>
      </div>
    </section>

    <section class="workload-page__summary" v-loading="loading">
      <article class="workload-summary-card">
        <span>项目经理人数</span>
        <strong>{{ managerWorkloads.length }}</strong>
      </article>
      <article class="workload-summary-card">
        <span>经理负责项目</span>
        <strong>{{ managerProjectLinks }}</strong>
      </article>
      <article class="workload-summary-card">
        <span>员工人数</span>
        <strong>{{ employeeWorkloads.length }}</strong>
      </article>
      <article class="workload-summary-card">
        <span>员工参与项目</span>
        <strong>{{ employeeProjectLinks }}</strong>
      </article>
    </section>

    <section class="workload-page__highlights" v-loading="loading">
      <article class="workload-highlight">
        <span>经理负载最高</span>
        <strong>{{ busiestManager ? busiestManager.label : '暂无' }}</strong>
        <p>{{ busiestManager ? `${busiestManager.projectCount} 个负责项目` : '暂无项目经理负载' }}</p>
      </article>
      <article class="workload-highlight">
        <span>员工负载最高</span>
        <strong>{{ busiestEmployee ? busiestEmployee.label : '暂无' }}</strong>
        <p>{{ busiestEmployee ? `${busiestEmployee.projectCount} 个参与项目` : '暂无员工负载' }}</p>
      </article>
    </section>

    <div class="workload-page__sections">
      <section
        v-for="section in workloadSections"
        :key="section.key"
        class="workload-page__panel"
        v-loading="loading"
      >
        <div class="workload-page__panel-header">
          <div>
            <h3>{{ section.title }}</h3>
            <p>{{ section.description }}</p>
          </div>
        </div>

        <div v-if="section.topRows.length > 0" class="workload-rank">
          <article v-for="row in section.topRows" :key="row.userId" class="workload-rank__item">
            <div class="workload-rank__head">
              <strong>{{ row.label }}</strong>
              <span>{{ row.projectCount }} 个项目</span>
            </div>
            <div class="workload-rank__track" aria-hidden="true">
              <div
                class="workload-rank__bar"
                :style="{ width: barWidth(row.projectCount, section.maxProjectCount) }"
              ></div>
            </div>
          </article>
        </div>

        <el-empty v-else-if="!loading" :description="section.emptyText" />

        <el-table v-if="section.rows.length > 0" class="workload-table" :data="section.rows" :loading="loading">
          <el-table-column prop="label" :label="section.personLabel" min-width="170">
            <template #default="{ row }">
              <strong class="workload-table__employee">{{ row.label }}</strong>
            </template>
          </el-table-column>
          <el-table-column
            prop="projectCount"
            :label="section.countLabel"
            width="130"
            align="center"
            sortable
          />
          <el-table-column label="关联项目" min-width="360">
            <template #default="{ row }">
              <el-tooltip
                v-if="row.projectNames.length > 0"
                effect="light"
                placement="top-start"
                popper-class="workload-project-tooltip"
              >
                <template #content>
                  <div class="workload-project-tooltip__content">
                    <strong>{{ section.title }}关联项目</strong>
                    <ul>
                      <li v-for="name in row.projectNames" :key="name">{{ name }}</li>
                    </ul>
                  </div>
                </template>

                <div class="workload-table__projects" tabindex="0" aria-label="悬浮显示全部关联项目">
                  <span v-for="name in visibleProjectNames(row)" :key="name">{{ name }}</span>
                  <span v-if="hiddenProjectCount(row) > 0" class="workload-table__project-more">
                    +{{ hiddenProjectCount(row) }}
                  </span>
                </div>
              </el-tooltip>
              <span v-else class="workload-table__empty">暂无项目</span>
            </template>
          </el-table-column>
        </el-table>
      </section>
    </div>
  </AppShell>
</template>

<style scoped>
.workload-page__header {
  margin-bottom: 18px;
}

.workload-page__eyebrow {
  display: inline-block;
  margin-bottom: 8px;
  color: #0099ff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.workload-page__header h2 {
  color: #0f172a;
  font-size: 24px;
  line-height: 1.1;
}

.workload-page__header p {
  margin-top: 8px;
  max-width: 820px;
  color: #64748b;
  font-size: 13px;
}

.workload-page__summary,
.workload-page__highlights {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

.workload-summary-card,
.workload-highlight {
  min-width: 0;
  padding: 16px;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  background: #fff;
}

.workload-summary-card span,
.workload-highlight span {
  display: block;
  color: #94a3b8;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.workload-summary-card strong,
.workload-highlight strong {
  display: block;
  margin-top: 12px;
  color: #0f172a;
  font-size: 22px;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.workload-highlight p {
  margin-top: 8px;
  color: #64748b;
  font-size: 12px;
}

.workload-page__sections {
  display: grid;
  gap: 18px;
}

.workload-page__panel {
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
}

.workload-page__panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f8fafc;
  background: rgba(248, 250, 252, 0.35);
}

.workload-page__panel-header h3 {
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
}

.workload-page__panel-header p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 12px;
}

.workload-rank {
  display: grid;
  gap: 12px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8fafc;
}

.workload-rank__item {
  min-width: 0;
}

.workload-rank__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
}

.workload-rank__head strong {
  min-width: 0;
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.workload-rank__head span {
  flex: 0 0 auto;
  color: #64748b;
  font-size: 12px;
}

.workload-rank__track {
  height: 8px;
  border-radius: 999px;
  background: #e2e8f0;
  overflow: hidden;
}

.workload-rank__bar {
  height: 100%;
  border-radius: inherit;
  background: #0099ff;
}

.workload-table :deep(.el-table__inner-wrapper::before) {
  display: none;
}

.workload-table :deep(th.el-table__cell) {
  padding-top: 14px;
  padding-bottom: 14px;
  background: rgba(248, 250, 252, 0.5);
  color: #94a3b8;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
}

.workload-table :deep(td.el-table__cell),
.workload-table :deep(th.el-table__cell) {
  border-bottom-color: #f8fafc;
}

.workload-table__employee {
  color: #0f172a;
  font-size: 13px;
  font-weight: 600;
}

.workload-table__projects {
  display: flex;
  flex-wrap: wrap;
  width: fit-content;
  max-width: 100%;
  gap: 6px;
  cursor: default;
  outline: none;
}

.workload-table__projects:focus-visible {
  border-radius: 999px;
  box-shadow: 0 0 0 2px rgba(0, 153, 255, 0.28);
}

.workload-table__projects span {
  display: inline-flex;
  align-items: center;
  max-width: 180px;
  padding: 4px 8px;
  border-radius: 999px;
  background: #f8fafc;
  color: #475569;
  font-size: 11px;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.workload-table__project-more {
  color: #0099ff !important;
  background: #eff6ff !important;
}

.workload-table__empty {
  color: #94a3b8;
  font-size: 12px;
}

.workload-project-tooltip__content {
  max-width: min(520px, 78vw);
}

.workload-project-tooltip__content strong {
  display: block;
  margin-bottom: 8px;
  color: #0f172a;
  font-size: 12px;
  font-weight: 700;
}

.workload-project-tooltip__content ul {
  display: grid;
  gap: 6px;
  max-height: 320px;
  margin: 0;
  padding: 0 0 0 16px;
  overflow: auto;
}

.workload-project-tooltip__content li {
  color: #334155;
  font-size: 12px;
  line-height: 1.45;
}

:global(.workload-project-tooltip) {
  max-width: min(560px, 82vw);
  border-color: #e2e8f0 !important;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12);
}

@media (min-width: 768px) {
  .workload-page__summary {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .workload-summary-card strong,
  .workload-highlight strong {
    font-size: 24px;
  }
}
</style>
