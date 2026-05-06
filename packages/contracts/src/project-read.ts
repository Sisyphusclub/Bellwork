import type {
  EntityId,
  IsoDateTimeString,
  LocalDateString,
  LookupOption,
  PaginatedResponse,
} from './common.js'
import type { ProjectPriority, ProjectStatus } from './enums.js'

export interface ProjectAssignmentsView {
  projectManager: LookupOption
  softwareOwner: LookupOption
  softwareParticipants: LookupOption[]
  softwareManagers: LookupOption[]
}

export interface ProjectDetailResponse {
  id: EntityId
  rowVersion: number
  projectName: string
  releaseVersion: string
  priority: ProjectPriority
  status: ProjectStatus
  progress: number
  plannedStartDate: LocalDateString | null
  plannedEndDate: LocalDateString | null
  actualStartDate: LocalDateString | null
  actualEndDate: LocalDateString | null
  remark: string | null
  projectGroup: LookupOption
  responsibleTeam: LookupOption
  assignments: ProjectAssignmentsView
  createdAt: IsoDateTimeString
  updatedAt: IsoDateTimeString
}

export interface ProjectListItem {
  id: EntityId
  rowVersion: number
  projectName: string
  releaseVersion: string
  projectGroupLabel: string
  responsibleTeamLabel: string
  projectManagerLabel: string
  softwareOwnerLabel: string
  priority: ProjectPriority
  status: ProjectStatus
  progress: number
  plannedStartDate: LocalDateString | null
  plannedEndDate: LocalDateString | null
  actualStartDate: LocalDateString | null
  actualEndDate: LocalDateString | null
  updatedAt: IsoDateTimeString
}

export type ProjectListResponse = PaginatedResponse<ProjectListItem>
