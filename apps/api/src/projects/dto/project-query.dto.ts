import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import {
  projectPriorities,
  projectSortFields,
  projectStatuses,
  sortOrders,
  type ProjectPriority,
  type ProjectSortField,
  type ProjectStatus,
  type SortOrder,
} from '@project-management/contracts';

function normalizeString(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return value as undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export class ProjectQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsIn(projectSortFields)
  sortBy?: ProjectSortField;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsIn(sortOrders)
  sortOrder?: SortOrder;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsString()
  keyword?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsUUID()
  projectGroupId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsUUID()
  responsibleTeamId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsUUID()
  projectManagerUserId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsUUID()
  softwareOwnerUserId?: string;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsIn(projectStatuses)
  status?: ProjectStatus;

  @IsOptional()
  @Transform(({ value }) => normalizeString(value))
  @IsIn(projectPriorities)
  priority?: ProjectPriority;
}
