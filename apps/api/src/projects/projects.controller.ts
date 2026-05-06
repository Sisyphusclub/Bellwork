import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import type {
  CreateProjectRequest,
  DashboardSummaryResponse,
  ProjectDetailResponse,
  ProjectImportRequest,
  ProjectImportResponse,
  ProjectListResponse,
  UpdateProjectRequest,
} from '@project-management/contracts';
import { CreateProjectDto, UpdateProjectDto } from './dto/project-write.dto';
import { ProjectQueryDto } from './dto/project-query.dto';
import { ProjectsService } from './projects.service';

@Controller()
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Get('projects')
  listProjects(@Query() query: ProjectQueryDto): Promise<ProjectListResponse> {
    return this.projectsService.listProjects(query);
  }

  @Get('projects/:projectId')
  getProjectById(
    @Param('projectId') projectId: string,
  ): Promise<ProjectDetailResponse> {
    return this.projectsService.getProjectById(projectId);
  }

  @Post('projects')
  createProject(
    @Body() payload: CreateProjectDto,
  ): Promise<ProjectDetailResponse> {
    return this.projectsService.createProject(payload as CreateProjectRequest);
  }

  @Patch('projects/:projectId')
  updateProject(
    @Param('projectId') projectId: string,
    @Body() payload: UpdateProjectDto,
  ): Promise<ProjectDetailResponse> {
    return this.projectsService.updateProject(
      projectId,
      payload as UpdateProjectRequest,
    );
  }

  @Post('projects/import')
  importProjects(
    @Body() payload: ProjectImportRequest,
  ): Promise<ProjectImportResponse> {
    return this.projectsService.importProjects(payload);
  }

  @Delete('projects/:projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteProject(@Param('projectId') projectId: string): Promise<void> {
    await this.projectsService.deleteProject(projectId);
  }

  @Get('project-dashboard/summary')
  getDashboardSummary(
    @Query() query: ProjectQueryDto,
  ): Promise<DashboardSummaryResponse> {
    return this.projectsService.getDashboardSummary(query);
  }
}
