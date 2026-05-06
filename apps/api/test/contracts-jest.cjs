module.exports = {
  projectStatuses: ['not_started', 'in_progress', 'completed'],
  projectPriorities: ['high', 'medium', 'low'],
  sortOrders: ['asc', 'desc'],
  projectSortFields: [
    'updatedAt',
    'projectName',
    'releaseVersion',
    'priority',
    'status',
    'plannedStartDate',
    'plannedEndDate',
  ],
  projectQueryDefaults: {
    page: 1,
    pageSize: 20,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  },
}
