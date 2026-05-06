export type EntityId = string

export type LocalDateString = string

export type IsoDateTimeString = string

export interface LookupOption {
  id: EntityId
  label: string
}

export interface PaginatedResponse<TItem> {
  page: number
  pageSize: number
  total: number
  items: TItem[]
}
