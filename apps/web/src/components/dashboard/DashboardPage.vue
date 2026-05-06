<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import AppShell from '../layout/AppShell.vue'
import ProjectDetailModal from '../projects/ProjectDetailModal.vue'
import ProjectEditModal from '../projects/ProjectEditModal.vue'
import ProjectTable from '../projects/ProjectTable.vue'
import { getDashboardSummary, getProject, updateProject } from '../../api/projects'
import type { Project } from '../../utils/project-system'
import SummaryCards from './SummaryCards.vue'
import StatusPieChart from './StatusPieChart.vue'
import PriorityDonutChart from './PriorityDonutChart.vue'
import ProgressLineChart from './ProgressLineChart.vue'
import ManagerPieChart from './ManagerPieChart.vue'
import type { DashboardSummaryResponse } from '@project-management/contracts'

const loading = ref(false)
const summary = ref<DashboardSummaryResponse | null>(null)
const detailVisible = ref(false)
const editVisible = ref(false)
const currentProject = ref<Project | null>(null)

const summaryCards = computed(() => ({
  total: summary.value?.overview.totalProjects ?? 0,
  inProgress: summary.value?.overview.inProgressProjects ?? 0,
  completed: summary.value?.overview.completedProjects ?? 0,
  highPriority: summary.value?.overview.highPriorityProjects ?? 0,
}))

const statusDistribution = computed(() =>
  (summary.value?.statusDistribution ?? []).map((item) => ({
    label: item.status === 'in_progress' ? '进行中' : item.status === 'completed' ? '已完成' : '未开始',
    value: item.count,
    projects: (summary.value?.projectList.items ?? [])
      .filter((project) => project.status === item.status)
      .map((project) => project.projectName),
  })),
)

const priorityDistribution = computed(() =>
  (summary.value?.priorityDistribution ?? []).map((item) => ({
    label: item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低',
    value: item.count,
    projects: (summary.value?.projectList.items ?? [])
      .filter((project) => project.priority === item.priority)
      .map((project) => project.projectName),
  })),
)

const progressSeries = computed(() =>
  (summary.value?.progressSeries ?? []).map((item) => ({
    label: item.label,
    value: item.progress,
  })),
)

const managerDistribution = computed(() =>
  (summary.value?.managerDistribution ?? []).map((item) => ({
    label: item.label,
    value: item.count,
    projects: item.projectNames,
  })),
)

const tableItems = computed<Project[]>(() =>
  (summary.value?.projectList.items ?? []).map((item) => ({
    id: item.id,
    name: item.projectName,
    description: `${item.projectGroupLabel} / ${item.responsibleTeamLabel}`,
    manager: item.projectManagerLabel,
    priority: item.priority === 'high' ? '高' : item.priority === 'medium' ? '中' : '低',
    status: item.status === 'in_progress' ? '进行中' : item.status === 'completed' ? '已完成' : '未开始',
    progress: item.progress,
    endDate: item.plannedEndDate ?? '未设置',
    createdAt: item.plannedStartDate ?? '',
    updatedAt: item.updatedAt.slice(0, 10),
  })),
)

async function loadSummary() {
  loading.value = true
  try {
    summary.value = await getDashboardSummary({})
  } finally {
    loading.value = false
  }
}

async function openDetail(projectId: string) {
  const detail = await getProject(projectId)
  currentProject.value = {
    id: detail.id,
    name: detail.projectName,
    description: detail.remark ?? `${detail.projectGroup.label} / ${detail.responsibleTeam.label}`,
    manager: detail.assignments.projectManager.label,
    priority: detail.priority === 'high' ? '高' : detail.priority === 'medium' ? '中' : '低',
    status: detail.status === 'in_progress' ? '进行中' : detail.status === 'completed' ? '已完成' : '未开始',
    progress: detail.progress,
    endDate: detail.plannedEndDate ?? '未设置',
    createdAt: detail.createdAt.slice(0, 10),
    updatedAt: detail.updatedAt.slice(0, 10),
  }
  detailVisible.value = true
}

async function openEdit(projectId: string) {
  await openDetail(projectId)
  editVisible.value = true
}

async function handleSave(project: Project) {
  if (!currentProject.value) {
    return
  }

  const detail = await getProject(project.id)
  await updateProject(project.id, {
    projectGroupId: detail.projectGroup.id,
    responsibleTeamId: detail.responsibleTeam.id,
    projectName: project.name,
    releaseVersion: detail.releaseVersion,
    priority: project.priority === '高' ? 'high' : project.priority === '中' ? 'medium' : 'low',
    status: project.status === '进行中' ? 'in_progress' : project.status === '已完成' ? 'completed' : 'not_started',
    progress: project.progress,
    plannedStartDate: detail.plannedStartDate,
    plannedEndDate: project.endDate === '未设置' ? null : project.endDate,
    actualStartDate: detail.actualStartDate,
    actualEndDate: detail.actualEndDate,
    remark: project.description ?? null,
    assignments: {
      projectManagerUserId: detail.assignments.projectManager.id,
      softwareOwnerUserId: detail.assignments.softwareOwner.id,
      softwareParticipantUserIds: detail.assignments.softwareParticipants.map((item) => item.id),
      softwareManagerUserIds: detail.assignments.softwareManagers.map((item) => item.id),
    },
    rowVersion: detail.rowVersion,
  })

  ElMessage.success('项目已更新')
  await loadSummary()
}

onMounted(async () => {
  await loadSummary()
})
</script>

<template>
  <AppShell>
    <section class="dashboard-page__header">
      <div>
        <span class="dashboard-page__eyebrow">仪表盘</span>
        <h2>项目管理人员调度系统</h2>
        <p>所有统计卡片、图表与项目表格基于真实接口数据联动更新。</p>
      </div>
    </section>

    <SummaryCards :summary="summaryCards" />

    <section class="dashboard-page__charts">
      <StatusPieChart class="dashboard-page__chart-card" :data="statusDistribution" />
      <PriorityDonutChart class="dashboard-page__chart-card" :data="priorityDistribution" />
      <ManagerPieChart class="dashboard-page__chart-card dashboard-page__chart-card--manager" :data="managerDistribution" />
      <ProgressLineChart class="dashboard-page__chart-card" :data="progressSeries" />
    </section>

    <section class="dashboard-page__table-panel">
      <div class="dashboard-page__table-header">
        <div>
          <h3>项目列表</h3>
          <p>支持查看和编辑，操作后统计卡片与图表会实时更新。</p>
        </div>
      </div>

      <ProjectTable
        :items="tableItems"
        :loading="loading"
        :show-selection="false"
        :show-row-delete-action="false"
        :show-bulk-delete-action="false"
        @view="openDetail"
        @edit="openEdit"
      />
    </section>

    <ProjectDetailModal v-model="detailVisible" :project="currentProject" />
    <ProjectEditModal v-model="editVisible" :project="currentProject" @save="handleSave" />
  </AppShell>
</template>

<style scoped>
.dashboard-page__header {
  margin-bottom: 20px;
}

.dashboard-page__eyebrow {
  display: inline-block;
  margin-bottom: 8px;
  color: #0099ff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.dashboard-page__header h2 {
  color: #0f172a;
  font-size: 28px;
  line-height: 1.1;
}

.dashboard-page__header p {
  margin-top: 10px;
  max-width: 760px;
  color: #64748b;
  font-size: 14px;
}

.dashboard-page__charts {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-top: 20px;
}

.dashboard-page__table-panel {
  margin-top: 20px;
  padding: 0;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
}

.dashboard-page__table-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px;
  border-bottom: 1px solid #f8fafc;
  background: rgba(248, 250, 252, 0.35);
}

.dashboard-page__table-header h3 {
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
}

.dashboard-page__table-header p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 12px;
}

@media (min-width: 960px) {
  .dashboard-page__charts {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px;
  }

  .dashboard-page__chart-card--manager {
    grid-column: 1 / -1;
  }

  .dashboard-page__charts :deep(.chart-card--wide) {
    grid-column: 1 / -1;
  }
}

@media (min-width: 1280px) {
  .dashboard-page__charts {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .dashboard-page__chart-card--manager {
    grid-column: auto;
  }
}
</style>
