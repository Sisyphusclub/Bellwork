import type { EntityId, LocalDateString } from './common.js'
import type { ProjectPriority, ProjectStatus } from './enums.js'

export interface ProjectAssignmentsInput {
  projectManagerUserId: EntityId
  softwareOwnerUserId: EntityId
  softwareParticipantUserIds: EntityId[]
  softwareManagerUserIds: EntityId[]
}

export interface CreateProjectRequest {
  projectGroupId: EntityId
  responsibleTeamId: EntityId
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
  assignments: ProjectAssignmentsInput
}

export interface UpdateProjectRequest extends CreateProjectRequest {
  rowVersion: number
}
