import { computed, ref } from 'vue'

export interface Project {
  id: string
  name: string
  description?: string
  manager: string
  priority: '高' | '中' | '低'
  status: '未开始' | '进行中' | '已完成'
  progress: number
  endDate: string
  createdAt: string
  updatedAt: string
}

const seedProjects: Project[] = [
  {
    id: 'XM-001',
    name: '【东北农业大学】仓储配送中心及生产制造系统',
    description: '项目集：智能制造；项目组：MOM、IOT；备注：10号去昆山硬件联调。',
    manager: '齐阿荣',
    priority: '高',
    status: '已完成',
    progress: 95,
    endDate: '2025-12-09',
    createdAt: '2025-11-01',
    updatedAt: '2025-11-30',
  },
  {
    id: 'XM-002',
    name: '【东方理工】东方理工智能制造平台',
    description: '项目组：MOM、IOT；备注：需求已确认，开发中。',
    manager: '齐阿荣',
    priority: '高',
    status: '进行中',
    progress: 25,
    endDate: '2026-01-31',
    createdAt: '2026-01-01',
    updatedAt: '2026-01-08',
  },
  {
    id: 'XM-003',
    name: '【交付】国家开放大学平台适应性优化',
    description: '项目集：数智化实践教育平台；备注：等待提供服务器部署。',
    manager: '林功海',
    priority: '中',
    status: '已完成',
    progress: 99,
    endDate: '2025-12-31',
    createdAt: '2024-03-01',
    updatedAt: '2026-12-31',
  },
  {
    id: 'XM-004',
    name: '【贝尔】学校数据大屏',
    description: '项目组：IOT；备注：设计完成，开发确认学校数据后即可开发。',
    manager: '林功海',
    priority: '中',
    status: '进行中',
    progress: 50,
    endDate: '2025-01-15',
    createdAt: '2025-12-16',
    updatedAt: '2025-12-16',
  },
  {
    id: 'XM-005',
    name: '【贝尔】教师端AI实验报告评审',
    description: '项目组：WEB；备注：测试服务器部署。',
    manager: '林功海',
    priority: '低',
    status: '进行中',
    progress: 50,
    endDate: '待定',
    createdAt: '2025-12-17',
    updatedAt: '2025-12-17',
  },
  {
    id: 'XM-006',
    name: '【交付】重庆大学非标测控',
    description: '项目组：IOT；备注：与电控对接。',
    manager: '林功海',
    priority: '中',
    status: '未开始',
    progress: 0,
    endDate: '待定',
    createdAt: '待定',
    updatedAt: '待定',
  },
  {
    id: 'XM-007',
    name: '【贝尔】大连市揭榜挂帅数据采集',
    description: '项目组：IOT；备注：与电控/AI对接。',
    manager: '林功海',
    priority: '中',
    status: '进行中',
    progress: 20,
    endDate: '2025-01-12',
    createdAt: '2025-01-06',
    updatedAt: '2025-01-06',
  },
  {
    id: 'XM-008',
    name: '【贝尔】机器人单腿实验结合视觉识别',
    description: '项目组：IOT、AI；备注：与电控/AI对接。',
    manager: '林功海',
    priority: '低',
    status: '进行中',
    progress: 40,
    endDate: '待定',
    createdAt: '2025-11-01',
    updatedAt: '待定',
  },
  {
    id: 'XM-009',
    name: '【贝尔】新型标准压力机测控系统',
    description: '项目组：IOT；备注：与电控对接。',
    manager: '林功海',
    priority: '高',
    status: '进行中',
    progress: 90,
    endDate: '2025-12-31',
    createdAt: '2025-12-29',
    updatedAt: '待定',
  },
  {
    id: 'XM-010',
    name: '【贝尔】新型标准测控系统远程测控页面',
    description: '项目组：IOT、WEB；备注：与机械原理一同进行。',
    manager: '林功海',
    priority: '中',
    status: '进行中',
    progress: 60,
    endDate: '2025-12-31',
    createdAt: '2025-12-29',
    updatedAt: '待定',
  },
]

const projectsRef = ref<Project[]>(seedProjects.map((project) => ({ ...project })))

export function createEmptyProject(): Project {
  const today = new Date().toISOString().slice(0, 10)
  return {
    id: `XM-${String(projectsRef.value.length + 1).padStart(3, '0')}`,
    name: '',
    description: '',
    manager: '',
    priority: '中',
    status: '未开始',
    progress: 0,
    endDate: today,
    createdAt: today,
    updatedAt: today,
  }
}

export function useProjectSystem() {
  const projects = computed(() => projectsRef.value)

  const summary = computed(() => ({
    total: projectsRef.value.length,
    inProgress: projectsRef.value.filter((project) => project.status === '进行中').length,
    completed: projectsRef.value.filter((project) => project.status === '已完成').length,
    highPriority: projectsRef.value.filter((project) => project.priority === '高').length,
  }))

  const statusDistribution = computed(() => [
    {
      label: '进行中',
      value: projectsRef.value.filter((project) => project.status === '进行中').length,
      projects: projectsRef.value.filter((project) => project.status === '进行中').map((project) => project.name),
    },
    {
      label: '已完成',
      value: projectsRef.value.filter((project) => project.status === '已完成').length,
      projects: projectsRef.value.filter((project) => project.status === '已完成').map((project) => project.name),
    },
    {
      label: '未开始',
      value: projectsRef.value.filter((project) => project.status === '未开始').length,
      projects: projectsRef.value.filter((project) => project.status === '未开始').map((project) => project.name),
    },
  ])

  const priorityDistribution = computed(() => [
    {
      label: '高',
      value: projectsRef.value.filter((project) => project.priority === '高').length,
      projects: projectsRef.value.filter((project) => project.priority === '高').map((project) => project.name),
    },
    {
      label: '中',
      value: projectsRef.value.filter((project) => project.priority === '中').length,
      projects: projectsRef.value.filter((project) => project.priority === '中').map((project) => project.name),
    },
    {
      label: '低',
      value: projectsRef.value.filter((project) => project.priority === '低').length,
      projects: projectsRef.value.filter((project) => project.priority === '低').map((project) => project.name),
    },
  ])

  const progressSeries = computed(() =>
    projectsRef.value.map((project) => ({
      label: project.name,
      value: project.progress,
    })),
  )

  function getProjectById(id: string): Project | undefined {
    return projectsRef.value.find((project) => project.id === id)
  }

  function addProject(nextProject: Project): void {
    projectsRef.value = [{ ...nextProject }, ...projectsRef.value]
  }

  function updateProject(nextProject: Project): void {
    projectsRef.value = projectsRef.value.map((project) => (project.id === nextProject.id ? { ...nextProject } : project))
  }

  function deleteProject(id: string): void {
    projectsRef.value = projectsRef.value.filter((project) => project.id !== id)
  }

  return {
    projects,
    summary,
    statusDistribution,
    priorityDistribution,
    progressSeries,
    getProjectById,
    addProject,
    updateProject,
    deleteProject,
  }
}
