import type { EntityId, IsoDateTimeString, PaginatedResponse } from './common.js'
import type { ProjectListItem } from './project-read.js'
import type { ProjectAssignmentRole, ProjectPriority, ProjectStatus } from './enums.js'

export interface StatusDistributionItem {
  status: ProjectStatus
  count: number
}

export interface PriorityDistributionItem {
  priority: ProjectPriority
  count: number
}

export interface ProgressSeriesItem {
  projectId: string
  label: string
  progress: number
  updatedAt: IsoDateTimeString
}

export interface ProjectManagerDistributionItem {
  userId: EntityId
  label: string
  count: number
  projectNames: string[]
}

export interface EmployeeWorkloadItem {
  userId: EntityId
  label: string
  totalProjects: number
  inProgressProjects: number
  highPriorityProjects: number
  roleCounts: Record<ProjectAssignmentRole, number>
  roleProjectNames: Record<ProjectAssignmentRole, string[]>
  projectNames: string[]
}

export interface DashboardOverview {
  totalProjects: number
  inProgressProjects: number
  completedProjects: number
  highPriorityProjects: number
}

export interface DashboardSummaryResponse {
  overview: DashboardOverview
  statusDistribution: StatusDistributionItem[]
  priorityDistribution: PriorityDistributionItem[]
  progressSeries: ProgressSeriesItem[]
  managerDistribution: ProjectManagerDistributionItem[]
  employeeWorkloads: EmployeeWorkloadItem[]
  projectList: PaginatedResponse<ProjectListItem>
}
