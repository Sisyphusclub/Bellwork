import { projectQueryDefaults, type ProjectQuery } from '@project-management/contracts'

export function withProjectQueryDefaults(query: ProjectQuery): Required<Pick<ProjectQuery, 'page' | 'pageSize' | 'sortBy' | 'sortOrder'>> & ProjectQuery {
  return {
    page: query.page ?? projectQueryDefaults.page,
    pageSize: query.pageSize ?? projectQueryDefaults.pageSize,
    sortBy: query.sortBy ?? projectQueryDefaults.sortBy,
    sortOrder: query.sortOrder ?? projectQueryDefaults.sortOrder,
    ...query,
  }
}

export function serializeProjectQuery(query: ProjectQuery): Record<string, string | number | undefined> {
  const normalized = withProjectQueryDefaults(query)

  return {
    page: normalized.page,
    pageSize: normalized.pageSize,
    sortBy: normalized.sortBy,
    sortOrder: normalized.sortOrder,
    keyword: normalized.keyword,
    projectGroupId: normalized.projectGroupId,
    responsibleTeamId: normalized.responsibleTeamId,
    projectManagerUserId: normalized.projectManagerUserId,
    softwareOwnerUserId: normalized.softwareOwnerUserId,
    status: normalized.status,
    priority: normalized.priority,
  }
}

export function deserializeProjectQuery(searchParams: URLSearchParams): ProjectQuery {
  return {
    page: searchParams.get('page') ? Number(searchParams.get('page')) : undefined,
    pageSize: searchParams.get('pageSize') ? Number(searchParams.get('pageSize')) : undefined,
    sortBy: searchParams.get('sortBy') ?? undefined,
    sortOrder: searchParams.get('sortOrder') ?? undefined,
    keyword: searchParams.get('keyword') ?? undefined,
    projectGroupId: searchParams.get('projectGroupId') ?? undefined,
    responsibleTeamId: searchParams.get('responsibleTeamId') ?? undefined,
    projectManagerUserId: searchParams.get('projectManagerUserId') ?? undefined,
    softwareOwnerUserId: searchParams.get('softwareOwnerUserId') ?? undefined,
    status: searchParams.get('status') ?? undefined,
    priority: searchParams.get('priority') ?? undefined,
  } as ProjectQuery
}
