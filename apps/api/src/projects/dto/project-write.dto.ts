import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  projectPriorities,
  projectStatuses,
} from '@project-management/contracts';

class ProjectAssignmentsInputDto {
  @IsString()
  @IsNotEmpty()
  projectManagerUserId!: string;

  @IsString()
  @IsNotEmpty()
  softwareOwnerUserId!: string;

  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  softwareParticipantUserIds!: string[];

  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  softwareManagerUserIds!: string[];
}

class BaseProjectWriteDto {
  @IsString()
  @IsNotEmpty()
  projectGroupId!: string;

  @IsString()
  @IsNotEmpty()
  responsibleTeamId!: string;

  @IsString()
  @IsNotEmpty()
  projectName!: string;

  @IsString()
  @IsNotEmpty()
  releaseVersion!: string;

  @IsIn(projectPriorities)
  priority!: string;

  @IsIn(projectStatuses)
  status!: string;

  @IsInt()
  @Min(0)
  @Max(100)
  progress!: number;

  @IsOptional()
  @IsString()
  plannedStartDate!: string | null;

  @IsOptional()
  @IsString()
  plannedEndDate!: string | null;

  @IsOptional()
  @IsString()
  actualStartDate!: string | null;

  @IsOptional()
  @IsString()
  actualEndDate!: string | null;

  @IsOptional()
  @IsString()
  remark!: string | null;

  @ValidateNested()
  @Type(() => ProjectAssignmentsInputDto)
  assignments!: ProjectAssignmentsInputDto;
}

export class CreateProjectDto extends BaseProjectWriteDto {}

export class UpdateProjectDto extends BaseProjectWriteDto {
  @IsInt()
  @Min(1)
  rowVersion!: number;
}
