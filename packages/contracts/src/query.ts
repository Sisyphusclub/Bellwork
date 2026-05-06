import type { EntityId } from './common.js'
import type {
  ProjectPriority,
  ProjectSortField,
  ProjectStatus,
  SortOrder,
} from './enums.js'

export interface LookupQuery {
  page?: number
  pageSize?: number
  keyword?: string
}

export interface ProjectQuery {
  page?: number
  pageSize?: number
  sortBy?: ProjectSortField
  sortOrder?: SortOrder
  keyword?: string
  projectGroupId?: EntityId
  responsibleTeamId?: EntityId
  projectManagerUserId?: EntityId
  softwareOwnerUserId?: EntityId
  status?: ProjectStatus
  priority?: ProjectPriority
}

export const projectQueryDefaults = {
  page: 1,
  pageSize: 20,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
} satisfies {
  page: number
  pageSize: number
  sortBy: ProjectSortField
  sortOrder: SortOrder
}
