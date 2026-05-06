export const projectStatuses = ['not_started', 'in_progress', 'completed'] as const

export type ProjectStatus = (typeof projectStatuses)[number]

export const projectPriorities = ['high', 'medium', 'low'] as const

export type ProjectPriority = (typeof projectPriorities)[number]

export const projectAssignmentRoles = [
  'project_manager',
  'software_owner',
  'software_participant',
  'software_manager',
] as const

export type ProjectAssignmentRole = (typeof projectAssignmentRoles)[number]

export const sortOrders = ['asc', 'desc'] as const

export type SortOrder = (typeof sortOrders)[number]

export const projectSortFields = [
  'updatedAt',
  'projectName',
  'releaseVersion',
  'priority',
  'status',
  'plannedStartDate',
  'plannedEndDate',
] as const

export type ProjectSortField = (typeof projectSortFields)[number]
