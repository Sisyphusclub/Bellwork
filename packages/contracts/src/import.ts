import type { ProjectPriority, ProjectStatus } from './enums.js'

export interface ProjectImportRow {
  rowIndex: number
  projectName: string
  projectGroupName?: string | null
  teamName?: string | null
  managerName?: string | null
  softwareOwnerName?: string | null
  softwareDeveloperNames?: string[] | null
  priority?: ProjectPriority | null
  status?: ProjectStatus | null
  progress?: number | null
  releaseVersion?: string | null
  plannedStartDate?: string | null
  plannedEndDate?: string | null
  actualStartDate?: string | null
  actualEndDate?: string | null
  remark?: string | null
}

export interface ProjectImportRequest {
  rows: ProjectImportRow[]
}

export interface ProjectImportResultItem {
  rowIndex: number
  projectName: string
  success: boolean
  message: string
}

export interface ProjectImportResponse {
  successCount: number
  failureCount: number
  results: ProjectImportResultItem[]
}
