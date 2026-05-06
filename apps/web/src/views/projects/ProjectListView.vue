<script setup lang="ts">
import { Delete, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import * as XLSX from 'xlsx'
import AppShell from '../../components/layout/AppShell.vue'
import ProjectDetailModal from '../../components/projects/ProjectDetailModal.vue'
import ProjectTable from '../../components/projects/ProjectTable.vue'
import type { Project } from '../../utils/project-system'
import { deleteProject, getProject, getProjectGroups, getTeams, getUsers, importProjects, listProjects } from '../../api/projects'
import type { LookupOption, ProjectDetailResponse, ProjectImportRow, ProjectListItem } from '@project-management/contracts'

const router = useRouter()
const detailVisible = ref(false)
const currentProject = ref<Project | null>(null)
const searchKeyword = ref('')
const loading = ref(false)
const importing = ref(false)
const projects = ref<Project[]>([])
const selectedProjectIds = ref<string[]>([])
const projectGroups = ref<LookupOption[]>([])
const teams = ref<LookupOption[]>([])
const users = ref<LookupOption[]>([])
const importInput = ref<HTMLInputElement | null>(null)
const selectedProjectCount = computed(() => selectedProjectIds.value.length)
const DEFAULT_IMPORT_MANAGER_NAME = '未分配'

const filteredProjects = computed(() => {
  const keyword = searchKeyword.value.trim().toLowerCase()

  if (!keyword) {
    return projects.value
  }

  return projects.value.filter((project) =>
    [project.name, project.manager, project.priority, project.status, project.description ?? '']
      .join(' ')
      .toLowerCase()
      .includes(keyword),
  )
})

function mapDetailToProject(detail: ProjectDetailResponse): Project {
  return {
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
}

function mapListItemsToProjects(items: ProjectListItem[]): Project[] {
  return items.map((item) => ({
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
  }))
}

async function listAllProjects(): Promise<ProjectListItem[]> {
  const firstResponse = await listProjects({})
  const totalPages = Math.ceil(firstResponse.total / firstResponse.pageSize)

  if (totalPages <= firstResponse.page) {
    return firstResponse.items
  }

  const remainingResponses = await Promise.all(
    Array.from({ length: totalPages - firstResponse.page }, (_, index) =>
      listProjects({
        page: firstResponse.page + index + 1,
        pageSize: firstResponse.pageSize,
      }),
    ),
  )

  return [
    ...firstResponse.items,
    ...remainingResponses.flatMap((response) => response.items),
  ]
}

async function loadReferenceData() {
  const [groupResponse, teamResponse, userResponse] = await Promise.all([
    getProjectGroups({ page: 1, pageSize: 100 }),
    getTeams({ page: 1, pageSize: 100 }),
    getUsers({ page: 1, pageSize: 100 }),
  ])

  projectGroups.value = groupResponse.items
  teams.value = teamResponse.items
  users.value = userResponse.items
}

async function loadProjects() {
  loading.value = true
  try {
    const items = await listAllProjects()
    projects.value = mapListItemsToProjects(items)
  } finally {
    loading.value = false
  }
}

async function openDetail(projectId: string) {
  const detail = await getProject(projectId)
  currentProject.value = mapDetailToProject(detail)
  detailVisible.value = true
}

function openEdit(projectId: string) {
  void router.push(`/projects/${projectId}/edit`)
}

function openCreate() {
  void router.push('/projects/new')
}

function openImport() {
  importInput.value?.click()
}

async function confirmDelete(projectId: string) {
  const project = projects.value.find((item) => item.id === projectId)

  if (!project) {
    return
  }

  const confirmed = await ElMessageBox.confirm(`确定删除项目“${project.name}”吗？`, '删除确认', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => true).catch(() => false)

  if (!confirmed) {
    return
  }

  await deleteProject(projectId)
  ElMessage.success('项目已删除')
  await loadProjects()
}

async function confirmDeleteSelected(projectIds: string[]) {
  const selectedProjects = projects.value.filter((item) => projectIds.includes(item.id))

  if (selectedProjects.length === 0) {
    return
  }

  const confirmed = await ElMessageBox.confirm(`确定删除已选的 ${selectedProjects.length} 个项目吗？`, '一键删除确认', {
    confirmButtonText: '一键删除',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => true).catch(() => false)

  if (!confirmed) {
    return
  }

  await Promise.all(selectedProjects.map((project) => deleteProject(project.id)))
  ElMessage.success(`已删除 ${selectedProjects.length} 个项目`)
  selectedProjectIds.value = []
  await loadProjects()
}

function handleSelectionChange(projectIds: string[]) {
  selectedProjectIds.value = projectIds
}

async function deleteSelectedProjects() {
  await confirmDeleteSelected(selectedProjectIds.value)
}

function handleDetailClose(value: boolean) {
  detailVisible.value = value

  if (!value) {
    currentProject.value = null
  }
}

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .replace(/\s+/g, '')
    .toLowerCase()
}

function normalizePriority(value: unknown): 'high' | 'medium' | 'low' {
  const raw = String(value ?? '').trim().toLowerCase()
  if (raw.includes('高') || raw.includes('high')) return 'high'
  if (raw.includes('低') || raw.includes('low')) return 'low'
  return 'medium'
}

function normalizeProgress(value: unknown): number {
  if (value === null || value === undefined || value === '') {
    return 0
  }

  const raw = typeof value === 'string' ? value.replace('%', '').trim() : value
  const num = Number(raw)

  if (Number.isNaN(num)) {
    return 0
  }

  if (num <= 1) {
    return Math.max(0, Math.min(100, Math.round(num * 100)))
  }

  return Math.max(0, Math.min(100, Math.round(num)))
}

function normalizeStatus(value: unknown, progress: number): 'not_started' | 'in_progress' | 'completed' {
  const raw = String(value ?? '').trim()

  if (raw.includes('完成')) {
    return 'completed'
  }

  if (raw.includes('需求') || raw.includes('未开始')) {
    return progress === 0 ? 'not_started' : 'in_progress'
  }

  if (raw.includes('开发') || raw.includes('进行') || raw.includes('交付') || raw.includes('设计') || raw.includes('暂停')) {
    return progress === 0 ? 'not_started' : 'in_progress'
  }

  if (progress === 100) {
    return 'completed'
  }

  if (progress > 0) {
    return 'in_progress'
  }

  return 'not_started'
}

function excelSerialToDate(value: number): string {
  const utcDays = Math.floor(value - 25569)
  const utcValue = utcDays * 86400
  return new Date(utcValue * 1000).toISOString().slice(0, 10)
}

function normalizeDate(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getFullYear()
    const month = String(value.getMonth() + 1).padStart(2, '0')
    const day = String(value.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  }

  if (typeof value === 'number' && value > 30000) {
    return excelSerialToDate(value)
  }

  const raw = String(value).trim()

  if (!raw || raw === '待定' || raw === '-') {
    return null
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    return raw
  }

  const zhDateMatch = raw.match(/(\d{4})年(\d{1,2})月(\d{1,2})日?/)
  if (zhDateMatch) {
    const [, year, month, day] = zhDateMatch
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  }

  return null
}

function getCell(row: unknown[], headerIndex: Map<string, number>, aliases: string[], allowPartialMatch = true): unknown {
  for (const alias of aliases) {
    const index = headerIndex.get(normalizeHeader(alias))
    if (index !== undefined) {
      return row[index]
    }
  }

  if (!allowPartialMatch) {
    return ''
  }

  for (const alias of aliases) {
    const normalizedAlias = normalizeHeader(alias)
    const matchedEntry = [...headerIndex.entries()].find(([header]) =>
      header.length > 0 && normalizedAlias.length > 0 && header.includes(normalizedAlias),
    )

    if (matchedEntry) {
      return row[matchedEntry[1]]
    }
  }

  return ''
}

function getTextCell(row: unknown[], headerIndex: Map<string, number>, aliases: string[]): string {
  return String(getCell(row, headerIndex, aliases)).trim()
}

function splitNameCell(value: unknown): string[] {
  const raw = String(value ?? '').trim()

  if (!raw) {
    return []
  }

  const names = raw
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split(/[、,，;；\/\\|\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  return [...new Set(names)]
}

function getNameListCell(row: unknown[], headerIndex: Map<string, number>, aliases: string[]): string[] {
  return splitNameCell(getCell(row, headerIndex, aliases, false))
}

function buildImportRows(rows: unknown[][], headerIndex: Map<string, number>): ProjectImportRow[] {
  return rows.slice(1).flatMap((row, rowIndex) => {
    const projectName = getTextCell(row, headerIndex, ['项目名', '项目名称'])
    if (!projectName) {
      return []
    }

    const releaseVersion = getTextCell(row, headerIndex, ['版本号', '版本']) || 'v1.0.0'
    const progress = normalizeProgress(getCell(row, headerIndex, ['当前进度', '进度']))
    const status = normalizeStatus(getCell(row, headerIndex, ['当前状态', '状态']), progress)
    const priority = normalizePriority(getCell(row, headerIndex, ['优先级']))
    const softwareOwnerName = getTextCell(row, headerIndex, [
      '软件负责人',
      '软件责任人',
      '研发负责人',
      '开发负责人',
      '技术负责人',
      '程序负责人',
    ])
    const softwareDeveloperNames = getNameListCell(row, headerIndex, [
      '软件研发',
      '软件研发人员',
      '研发人员',
      '软件开发',
      '软件开发人员',
      '开发人员',
      '程序开发',
      '参与开发',
      '开发成员',
      '研发工程师',
      '软件工程师',
    ])
    const managerName = getTextCell(row, headerIndex, [
      '软件项目经理',
      '项目经理',
      '负责人',
      '项目负责人',
      '责任人',
      '主责',
      '主负责人',
      '负责人员',
      '负责人姓名',
      '项目经理/负责人',
      '项目管理人员',
      'pm',
      'PM',
    ]) || softwareOwnerName || DEFAULT_IMPORT_MANAGER_NAME

    return [{
      rowIndex: rowIndex + 2,
      projectName,
      projectGroupName: getTextCell(row, headerIndex, ['负责项目组', '项目组', '项目集']) || null,
      teamName: getTextCell(row, headerIndex, ['负责团队', '团队']) || null,
      managerName,
      softwareOwnerName: softwareOwnerName || managerName,
      softwareDeveloperNames: softwareDeveloperNames.length > 0 ? softwareDeveloperNames : null,
      priority,
      status,
      progress,
      releaseVersion,
      plannedStartDate: normalizeDate(getCell(row, headerIndex, ['预计开始时间', '预计开始日期'])),
      plannedEndDate: normalizeDate(getCell(row, headerIndex, ['预计结束时间', '预计结束日期'])),
      actualStartDate: normalizeDate(getCell(row, headerIndex, ['实际开始时间', '实际开始日期'])),
      actualEndDate: normalizeDate(getCell(row, headerIndex, ['实际结束时间', '实际结束日期'])),
      remark: getTextCell(row, headerIndex, ['备注', '项目描述', '说明']) || null,
    }]
  })
}

async function importExcel(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) {
    return
  }

  importing.value = true
  try {
    if (projectGroups.value.length === 0 || teams.value.length === 0 || users.value.length === 0) {
      await loadReferenceData()
    }

    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array', cellDates: true })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, defval: '' })

    if (rows.length < 2) {
      ElMessage.warning('Excel 内容为空，无法导入')
      return
    }

    const headers = rows[0]
    const headerIndex = new Map(headers.map((header, index) => [normalizeHeader(header), index]))
    const importRows = buildImportRows(rows, headerIndex)

    if (importRows.length === 0) {
      ElMessage.warning('未识别到可导入的项目行')
      return
    }

    const result = await importProjects({ rows: importRows })
    await loadReferenceData()
    await loadProjects()

    const failures = result.results
      .filter((item: { success: boolean }) => !item.success)
      .map((item: { rowIndex: number; projectName: string; message: string }) => `第 ${item.rowIndex} 行 ${item.projectName}：${item.message}`)

    const importSummary = [`成功导入 ${result.successCount} 条`, ...failures.slice(0, 10)]
      .filter(Boolean)
      .join('<br/>')

    await ElMessageBox.alert(
      importSummary,
      '导入结果',
      {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '知道了',
      },
    )
  } finally {
    input.value = ''
    importing.value = false
  }
}

onMounted(async () => {
  await loadReferenceData()
  await loadProjects()
})
</script>

<template>
  <AppShell>
    <section class="project-page__header">
      <div>
        <span class="project-page__eyebrow">项目管理</span>
        <h2>实时调度列表</h2>
        <p>当前页面已切换为真实接口数据，并支持项目查看、编辑、删除、新建与导入 Excel。</p>
      </div>
    </section>

    <section class="project-page__panel">
      <div class="project-page__panel-header">
        <div class="project-page__panel-title">
          <div>
            <h3>实时调度列表</h3>
            <p>项目基本信息、负责人、优先级、状态、进度与操作区统一对齐参考稿风格。</p>
          </div>
        </div>

        <div class="project-page__panel-controls">
          <el-input v-model="searchKeyword" class="project-page__search" placeholder="搜索项目..." :prefix-icon="Search" clearable />
          <el-button @click="openImport" :loading="importing">导入 Excel</el-button>
          <el-button type="danger" plain :icon="Delete" :disabled="selectedProjectCount === 0" @click="deleteSelectedProjects">一键删除</el-button>
          <el-button type="primary" :icon="Plus" @click="openCreate">新建项目</el-button>
          <input ref="importInput" type="file" accept=".xlsx,.xls" class="project-page__file-input" @change="importExcel" />
        </div>
      </div>

      <ProjectTable
        :items="filteredProjects"
        :loading="loading"
        :show-bulk-delete-action="false"
        @view="openDetail"
        @edit="openEdit"
        @delete="confirmDelete"
        @delete-selected="confirmDeleteSelected"
        @selection-change="handleSelectionChange"
      />
    </section>

    <ProjectDetailModal :model-value="detailVisible" :project="currentProject" @update:modelValue="handleDetailClose" />
  </AppShell>
</template>

<style scoped>
.project-page__header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}

.project-page__eyebrow {
  display: inline-block;
  margin-bottom: 8px;
  color: #0099ff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.project-page__header h2 {
  color: #0f172a;
  font-size: 24px;
  line-height: 1.1;
}

.project-page__header p {
  margin-top: 8px;
  max-width: 780px;
  color: #64748b;
  font-size: 13px;
}

.project-page__panel {
  padding: 0;
  border: 1px solid #e2e8f0;
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
}

.project-page__panel-header {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 12px;
  padding: 14px 14px 12px;
  border-bottom: 1px solid #f8fafc;
  background: rgba(248, 250, 252, 0.35);
}

.project-page__panel-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.project-page__panel-header h3 {
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
}

.project-page__panel-header p {
  margin-top: 4px;
  color: #94a3b8;
  font-size: 12px;
}

.project-page__panel-controls {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.project-page__panel-controls :deep(.el-button) {
  width: 100%;
}

.project-page__panel-controls :deep(.el-button + .el-button) {
  margin-left: 0;
}

.project-page__search {
  width: 100%;
}

.project-page__file-input {
  display: none;
}

@media (min-width: 768px) {
  .project-page__header {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
  }

  .project-page__panel-header {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 16px 20px;
  }

  .project-page__panel-controls {
    flex-direction: row;
    align-items: center;
    gap: 10px;
  }

  .project-page__panel-controls :deep(.el-button) {
    width: auto;
  }

  .project-page__search {
    width: 220px;
  }
}
</style>
