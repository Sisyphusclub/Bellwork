import type {
  CreateProjectRequest,
  DashboardSummaryResponse,
  LookupQuery,
  LookupResponse,
  ProjectDetailResponse,
  ProjectImportRequest,
  ProjectImportResponse,
  ProjectListResponse,
  ProjectQuery,
  UpdateProjectRequest,
} from '@project-management/contracts'
import { serializeProjectQuery } from '../utils/project-query'
import { request } from './http'

function serializeLookupQuery(query: LookupQuery): Record<string, string | number | undefined> {
  return {
    page: query.page,
    pageSize: query.pageSize,
    keyword: query.keyword,
  }
}

export function listProjects(query: ProjectQuery): Promise<ProjectListResponse> {
  return request<ProjectListResponse>('/projects', { query: serializeProjectQuery(query) })
}

export function getProject(projectId: string): Promise<ProjectDetailResponse> {
  return request<ProjectDetailResponse>(`/projects/${projectId}`)
}

export function createProject(payload: CreateProjectRequest): Promise<ProjectDetailResponse> {
  return request<ProjectDetailResponse>('/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateProject(projectId: string, payload: UpdateProjectRequest): Promise<ProjectDetailResponse> {
  return request<ProjectDetailResponse>(`/projects/${projectId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  })
}

export function deleteProject(projectId: string): Promise<void> {
  return request<void>(`/projects/${projectId}`, {
    method: 'DELETE',
  })
}

export function importProjects(payload: ProjectImportRequest): Promise<ProjectImportResponse> {
  return request<ProjectImportResponse>('/projects/import', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function getDashboardSummary(query: ProjectQuery): Promise<DashboardSummaryResponse> {
  return request<DashboardSummaryResponse>('/project-dashboard/summary', { query: serializeProjectQuery(query) })
}

export function getProjectGroups(query: LookupQuery = {}): Promise<LookupResponse> {
  return request<LookupResponse>('/project-groups', { query: serializeLookupQuery(query) })
}

export function getTeams(query: LookupQuery = {}): Promise<LookupResponse> {
  return request<LookupResponse>('/teams', { query: serializeLookupQuery(query) })
}

export function getUsers(query: LookupQuery = {}): Promise<LookupResponse> {
  return request<LookupResponse>('/users', { query: serializeLookupQuery(query) })
}
