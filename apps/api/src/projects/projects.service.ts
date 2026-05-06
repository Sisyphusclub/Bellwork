import { HttpStatus, Injectable } from '@nestjs/common';
import {
  projectPriorities,
  projectStatuses,
  projectQueryDefaults,
  type CreateProjectRequest,
  type DashboardSummaryResponse,
  type LookupOption,
  type ProjectAssignmentsView,
  type ProjectDetailResponse,
  type ProjectImportRequest,
  type ProjectImportResponse,
  type ProjectListItem,
  type ProjectListResponse,
  type ProjectPriority,
  type ProjectQuery,
  type ProjectStatus,
  type UpdateProjectRequest,
} from '@project-management/contracts';
import {
  Prisma,
  ProjectAssignmentRole,
  ProjectPriority as PrismaProjectPriority,
  ProjectStatus as PrismaProjectStatus,
} from '@prisma/client';
import { DomainException } from '../common/errors/domain.exception';
import { PrismaService } from '../prisma/prisma.service';

const localDatePattern = /^\d{4}-\d{2}-\d{2}$/;

type NormalizedProjectQuery = {
  page: number;
  pageSize: number;
  sortBy: ProjectQuery['sortBy'] extends undefined
    ? never
    : NonNullable<ProjectQuery['sortBy']>;
  sortOrder: ProjectQuery['sortOrder'] extends undefined
    ? never
    : NonNullable<ProjectQuery['sortOrder']>;
  keyword?: string;
  projectGroupId?: string;
  responsibleTeamId?: string;
  projectManagerUserId?: string;
  softwareOwnerUserId?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
};

type ProjectTransactionClient = Prisma.TransactionClient;

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private async findOrCreateUserByDisplayName(displayName: string): Promise<{
    id: string;
    displayName: string;
  }> {
    const normalizedName = displayName.trim();
    let user = await this.prisma.user.findFirst({
      where: { displayName: normalizedName },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: { displayName: normalizedName },
      });
    }

    return user;
  }

  private normalizeImportNames(names: string[] | null | undefined): string[] {
    const normalizedNames = names
      ?.map((name) => name.trim())
      .filter((name) => name.length > 0);

    return [...new Set(normalizedNames ?? [])];
  }

  async listProjects(query: ProjectQuery): Promise<ProjectListResponse> {
    const normalizedQuery = this.normalizeProjectQuery(query);
    const where = this.buildProjectWhere(normalizedQuery);

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          projectGroup: true,
          responsibleTeam: true,
          assignments: {
            include: { user: true },
          },
        },
        orderBy: { [normalizedQuery.sortBy]: normalizedQuery.sortOrder },
        skip: (normalizedQuery.page - 1) * normalizedQuery.pageSize,
        take: normalizedQuery.pageSize,
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      page: normalizedQuery.page,
      pageSize: normalizedQuery.pageSize,
      total,
      items: projects.map((project) => this.toProjectListItem(project)),
    };
  }

  async getProjectById(projectId: string): Promise<ProjectDetailResponse> {
    const project = await this.prisma.project.findFirst({
      where: {
        id: projectId,
        deletedAt: null,
      },
      include: {
        projectGroup: true,
        responsibleTeam: true,
        assignments: {
          include: { user: true },
        },
      },
    });

    if (!project) {
      throw new DomainException(
        HttpStatus.NOT_FOUND,
        'PROJECT_NOT_FOUND',
        '项目不存在',
      );
    }

    return this.toProjectDetailResponse(project);
  }

  async createProject(
    payload: CreateProjectRequest,
  ): Promise<ProjectDetailResponse> {
    this.validateProjectPayload(payload);
    await this.ensureReferenceDataExists(payload);
    await this.ensureBusinessKeyAvailable(payload);

    try {
      const project = await this.prisma.$transaction(async (tx) => {
        const created = await tx.project.create({
          data: {
            projectGroupId: payload.projectGroupId,
            responsibleTeamId: payload.responsibleTeamId,
            projectName: payload.projectName.trim(),
            releaseVersion: payload.releaseVersion.trim(),
            priority: payload.priority,
            status: payload.status,
            progress: payload.progress,
            plannedStartDate: this.toDateOrNull(payload.plannedStartDate),
            plannedEndDate: this.toDateOrNull(payload.plannedEndDate),
            actualStartDate: this.toDateOrNull(payload.actualStartDate),
            actualEndDate: this.toDateOrNull(payload.actualEndDate),
            remark: this.toNullableTrimmed(payload.remark),
          },
        });

        await this.replaceAssignments(tx, created.id, payload.assignments);

        return tx.project.findUniqueOrThrow({
          where: { id: created.id },
          include: {
            projectGroup: true,
            responsibleTeam: true,
            assignments: {
              include: { user: true },
            },
          },
        });
      });

      return this.toProjectDetailResponse(project);
    } catch (error) {
      this.rethrowPrismaError(error);
      throw error;
    }
  }

  async updateProject(
    projectId: string,
    payload: UpdateProjectRequest,
  ): Promise<ProjectDetailResponse> {
    this.validateProjectPayload(payload);

    const currentProject = await this.prisma.project.findFirst({
      where: { id: projectId, deletedAt: null },
    });

    if (!currentProject) {
      throw new DomainException(
        HttpStatus.NOT_FOUND,
        'PROJECT_NOT_FOUND',
        '项目不存在',
      );
    }

    if (currentProject.rowVersion !== payload.rowVersion) {
      throw new DomainException(
        HttpStatus.CONFLICT,
        'PROJECT_CONFLICT',
        '项目更新冲突',
        {
          details: { currentRowVersion: currentProject.rowVersion },
        },
      );
    }

    await this.ensureReferenceDataExists(payload);
    await this.ensureBusinessKeyAvailable(payload, projectId);

    try {
      const project = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.project.updateMany({
          where: {
            id: projectId,
            deletedAt: null,
            rowVersion: payload.rowVersion,
          },
          data: {
            projectGroupId: payload.projectGroupId,
            responsibleTeamId: payload.responsibleTeamId,
            projectName: payload.projectName.trim(),
            releaseVersion: payload.releaseVersion.trim(),
            priority: payload.priority,
            status: payload.status,
            progress: payload.progress,
            plannedStartDate: this.toDateOrNull(payload.plannedStartDate),
            plannedEndDate: this.toDateOrNull(payload.plannedEndDate),
            actualStartDate: this.toDateOrNull(payload.actualStartDate),
            actualEndDate: this.toDateOrNull(payload.actualEndDate),
            remark: this.toNullableTrimmed(payload.remark),
            rowVersion: { increment: 1 },
          },
        });

        if (updated.count === 0) {
          throw new DomainException(
            HttpStatus.CONFLICT,
            'PROJECT_CONFLICT',
            '项目更新冲突',
            {
              details: { currentRowVersion: currentProject.rowVersion },
            },
          );
        }

        await this.replaceAssignments(tx, projectId, payload.assignments);

        return tx.project.findUniqueOrThrow({
          where: { id: projectId },
          include: {
            projectGroup: true,
            responsibleTeam: true,
            assignments: {
              include: { user: true },
            },
          },
        });
      });

      return this.toProjectDetailResponse(project);
    } catch (error) {
      this.rethrowPrismaError(error);
      throw error;
    }
  }

  async deleteProject(projectId: string): Promise<void> {
    const deleted = await this.prisma.project.updateMany({
      where: {
        id: projectId,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });

    if (deleted.count === 0) {
      throw new DomainException(
        HttpStatus.NOT_FOUND,
        'PROJECT_NOT_FOUND',
        '项目不存在',
      );
    }
  }

  async importProjects(
    payload: ProjectImportRequest,
  ): Promise<ProjectImportResponse> {
    const defaultProjectGroup = await this.prisma.projectGroup.findFirst({
      orderBy: { name: 'asc' },
    });
    const defaultTeam = await this.prisma.team.findFirst({
      orderBy: { name: 'asc' },
    });

    if (!defaultProjectGroup || !defaultTeam) {
      throw new DomainException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'REFERENCE_DATA_NOT_FOUND',
        '基础数据不存在',
      );
    }

    let successCount = 0;
    const results: ProjectImportResponse['results'] = [];

    for (const row of payload.rows) {
      try {
        const projectGroup = row.projectGroupName
          ? ((await this.prisma.projectGroup.findFirst({
              where: {
                name: { contains: row.projectGroupName, mode: 'insensitive' },
              },
            })) ?? defaultProjectGroup)
          : defaultProjectGroup;

        const team = row.teamName
          ? ((await this.prisma.team.findFirst({
              where: { name: { contains: row.teamName, mode: 'insensitive' } },
            })) ?? defaultTeam)
          : defaultTeam;

        const managerName =
          row.managerName?.trim() || row.softwareOwnerName?.trim() || '未分配';
        const manager = await this.findOrCreateUserByDisplayName(managerName);

        const ownerName = row.softwareOwnerName?.trim() || managerName;
        const owner = await this.findOrCreateUserByDisplayName(ownerName);
        const developerUsers = await Promise.all(
          this.normalizeImportNames(row.softwareDeveloperNames).map((name) =>
            this.findOrCreateUserByDisplayName(name),
          ),
        );

        const normalizedStatus =
          row.status ??
          (row.progress === 100
            ? 'completed'
            : row.progress && row.progress > 0
              ? 'in_progress'
              : 'not_started');
        const normalizedProgress =
          normalizedStatus === 'completed'
            ? 100
            : normalizedStatus === 'not_started'
              ? 0
              : Math.min(Math.max(row.progress ?? 1, 1), 99);

        const actualStartDate =
          normalizedStatus === 'in_progress' || normalizedStatus === 'completed'
            ? (row.actualStartDate ??
              row.plannedStartDate ??
              row.plannedEndDate ??
              new Date().toISOString().slice(0, 10))
            : null;

        const actualEndDate =
          normalizedStatus === 'completed'
            ? (row.actualEndDate ?? row.plannedEndDate ?? actualStartDate)
            : (row.actualEndDate ?? null);

        const projectPayload: CreateProjectRequest = {
          projectGroupId: projectGroup.id,
          responsibleTeamId: team.id,
          projectName: row.projectName,
          releaseVersion: row.releaseVersion?.trim() || 'v1.0.0',
          priority: row.priority ?? 'medium',
          status: normalizedStatus,
          progress: normalizedProgress,
          plannedStartDate: row.plannedStartDate ?? null,
          plannedEndDate: row.plannedEndDate ?? null,
          actualStartDate,
          actualEndDate,
          remark: row.remark?.trim() || null,
          assignments: {
            projectManagerUserId: manager.id,
            softwareOwnerUserId: owner.id,
            softwareParticipantUserIds: [
              ...new Set(
                developerUsers
                  .map((user) => user.id)
                  .filter((userId) => userId !== manager.id),
              ),
            ],
            softwareManagerUserIds: [],
          },
        };

        const existingProject = await this.prisma.project.findFirst({
          where: {
            projectGroupId: projectPayload.projectGroupId,
            projectName: projectPayload.projectName,
            releaseVersion: projectPayload.releaseVersion,
            deletedAt: null,
          },
          select: { id: true, rowVersion: true },
        });

        if (existingProject) {
          await this.updateProject(existingProject.id, {
            ...projectPayload,
            rowVersion: existingProject.rowVersion,
          });
        } else {
          await this.createProject(projectPayload);
        }

        successCount += 1;
        results.push({
          rowIndex: row.rowIndex,
          projectName: row.projectName,
          success: true,
          message: existingProject ? '更新成功' : '导入成功',
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : '导入失败';
        results.push({
          rowIndex: row.rowIndex,
          projectName: row.projectName,
          success: false,
          message,
        });
      }
    }

    return {
      successCount,
      failureCount: results.length - successCount,
      results,
    };
  }

  async getDashboardSummary(
    query: ProjectQuery,
  ): Promise<DashboardSummaryResponse> {
    const normalizedQuery = this.normalizeProjectQuery(query);
    const where = this.buildProjectWhere(normalizedQuery);

    const [projects, totalProjects, users] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          projectGroup: true,
          responsibleTeam: true,
          assignments: {
            include: { user: true },
          },
        },
        orderBy: { [normalizedQuery.sortBy]: normalizedQuery.sortOrder },
        skip: (normalizedQuery.page - 1) * normalizedQuery.pageSize,
        take: normalizedQuery.pageSize,
      }),
      this.prisma.project.count({ where }),
      this.prisma.user.findMany({ orderBy: { displayName: 'asc' } }),
    ]);

    const allVisibleProjects = await this.prisma.project.findMany({
      where,
      include: {
        projectGroup: true,
        responsibleTeam: true,
        assignments: {
          include: { user: true },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    const overview = {
      totalProjects,
      inProgressProjects: allVisibleProjects.filter(
        (project) => project.status === PrismaProjectStatus.in_progress,
      ).length,
      completedProjects: allVisibleProjects.filter(
        (project) => project.status === PrismaProjectStatus.completed,
      ).length,
      highPriorityProjects: allVisibleProjects.filter(
        (project) => project.priority === PrismaProjectPriority.high,
      ).length,
    };

    const statusDistribution = projectStatuses.map((status) => ({
      status,
      count: allVisibleProjects.filter((project) => project.status === status)
        .length,
    }));

    const priorityDistribution = projectPriorities.map((priority) => ({
      priority,
      count: allVisibleProjects.filter(
        (project) => project.priority === priority,
      ).length,
    }));

    const duplicateNameCounts = new Map<string, number>();
    for (const project of allVisibleProjects) {
      duplicateNameCounts.set(
        project.projectName,
        (duplicateNameCounts.get(project.projectName) ?? 0) + 1,
      );
    }

    const progressSeries = allVisibleProjects.slice(0, 20).map((project) => ({
      projectId: project.id,
      label:
        (duplicateNameCounts.get(project.projectName) ?? 0) > 1
          ? `${project.projectName} (${project.releaseVersion})`
          : project.projectName,
      progress: project.progress,
      updatedAt: project.updatedAt.toISOString(),
    }));

    const managerDistribution = this.buildManagerDistribution(allVisibleProjects);
    const employeeWorkloads = this.buildEmployeeWorkloads(
      allVisibleProjects,
      users,
    );

    return {
      overview,
      statusDistribution,
      priorityDistribution,
      progressSeries,
      managerDistribution,
      employeeWorkloads,
      projectList: {
        page: normalizedQuery.page,
        pageSize: normalizedQuery.pageSize,
        total: totalProjects,
        items: projects.map((project) => this.toProjectListItem(project)),
      },
    };
  }

  private buildManagerDistribution(
    projects: ProjectWithRelations[],
  ): DashboardSummaryResponse['managerDistribution'] {
    const managerMap = new Map<
      string,
      { userId: string; label: string; count: number; projectNames: string[] }
    >();

    for (const project of projects) {
      const manager = project.assignments.find(
        (assignment) => assignment.role === ProjectAssignmentRole.project_manager,
      );

      if (!manager) {
        continue;
      }

      const current = managerMap.get(manager.user.id) ?? {
        userId: manager.user.id,
        label: manager.user.displayName,
        count: 0,
        projectNames: [],
      };

      current.count += 1;
      current.projectNames.push(project.projectName);
      managerMap.set(manager.user.id, current);
    }

    return [...managerMap.values()].sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'zh-Hans-CN'),
    );
  }

  private buildEmployeeWorkloads(
    projects: ProjectWithRelations[],
    users: Array<{ id: string; displayName: string }>,
  ): DashboardSummaryResponse['employeeWorkloads'] {
    type WorkloadAccumulator = {
      userId: string;
      label: string;
      projectIds: Set<string>;
      inProgressProjectIds: Set<string>;
      highPriorityProjectIds: Set<string>;
      roleProjectIds: Record<ProjectAssignmentRole, Set<string>>;
      roleProjectNames: Record<ProjectAssignmentRole, string[]>;
      projectNames: string[];
    };

    const createRoleProjectIds = (): Record<ProjectAssignmentRole, Set<string>> => ({
      [ProjectAssignmentRole.project_manager]: new Set<string>(),
      [ProjectAssignmentRole.software_owner]: new Set<string>(),
      [ProjectAssignmentRole.software_participant]: new Set<string>(),
      [ProjectAssignmentRole.software_manager]: new Set<string>(),
    });

    const createRoleProjectNames = (): Record<ProjectAssignmentRole, string[]> => ({
      [ProjectAssignmentRole.project_manager]: [],
      [ProjectAssignmentRole.software_owner]: [],
      [ProjectAssignmentRole.software_participant]: [],
      [ProjectAssignmentRole.software_manager]: [],
    });

    const workloads = new Map<string, WorkloadAccumulator>();
    const ensureWorkload = (user: { id: string; displayName: string }) => {
      const current = workloads.get(user.id);

      if (current) {
        return current;
      }

      const next = {
        userId: user.id,
        label: user.displayName,
        projectIds: new Set<string>(),
        inProgressProjectIds: new Set<string>(),
        highPriorityProjectIds: new Set<string>(),
        roleProjectIds: createRoleProjectIds(),
        roleProjectNames: createRoleProjectNames(),
        projectNames: [],
      };

      workloads.set(user.id, next);
      return next;
    };

    for (const user of users) {
      ensureWorkload(user);
    }

    for (const project of projects) {
      const assignmentsByUser = new Map<
        string,
        {
          user: { id: string; displayName: string };
          roles: Set<ProjectAssignmentRole>;
        }
      >();

      for (const assignment of project.assignments) {
        const current = assignmentsByUser.get(assignment.user.id) ?? {
          user: assignment.user,
          roles: new Set<ProjectAssignmentRole>(),
        };

        current.roles.add(assignment.role);
        assignmentsByUser.set(assignment.user.id, current);
      }

      for (const assignmentSummary of assignmentsByUser.values()) {
        const workload = ensureWorkload(assignmentSummary.user);
        const alreadyCountedProject = workload.projectIds.has(project.id);

        workload.projectIds.add(project.id);

        if (!alreadyCountedProject) {
          workload.projectNames.push(project.projectName);
        }

        if (project.status === PrismaProjectStatus.in_progress) {
          workload.inProgressProjectIds.add(project.id);
        }

        if (project.priority === PrismaProjectPriority.high) {
          workload.highPriorityProjectIds.add(project.id);
        }

        for (const role of assignmentSummary.roles) {
          if (!workload.roleProjectIds[role].has(project.id)) {
            workload.roleProjectNames[role].push(project.projectName);
          }

          workload.roleProjectIds[role].add(project.id);
        }
      }
    }

    return [...workloads.values()]
      .map((workload) => ({
        userId: workload.userId,
        label: workload.label,
        totalProjects: workload.projectIds.size,
        inProgressProjects: workload.inProgressProjectIds.size,
        highPriorityProjects: workload.highPriorityProjectIds.size,
        roleCounts: {
          [ProjectAssignmentRole.project_manager]:
            workload.roleProjectIds[ProjectAssignmentRole.project_manager].size,
          [ProjectAssignmentRole.software_owner]:
            workload.roleProjectIds[ProjectAssignmentRole.software_owner].size,
          [ProjectAssignmentRole.software_participant]:
            workload.roleProjectIds[ProjectAssignmentRole.software_participant].size,
          [ProjectAssignmentRole.software_manager]:
            workload.roleProjectIds[ProjectAssignmentRole.software_manager].size,
        },
        roleProjectNames: {
          [ProjectAssignmentRole.project_manager]:
            workload.roleProjectNames[ProjectAssignmentRole.project_manager],
          [ProjectAssignmentRole.software_owner]:
            workload.roleProjectNames[ProjectAssignmentRole.software_owner],
          [ProjectAssignmentRole.software_participant]:
            workload.roleProjectNames[ProjectAssignmentRole.software_participant],
          [ProjectAssignmentRole.software_manager]:
            workload.roleProjectNames[ProjectAssignmentRole.software_manager],
        },
        projectNames: workload.projectNames,
      }))
      .sort(
        (a, b) =>
          b.totalProjects - a.totalProjects ||
          a.label.localeCompare(b.label, 'zh-Hans-CN'),
      );
  }

  private normalizeProjectQuery(query: ProjectQuery): NormalizedProjectQuery {
    return {
      page: query.page ?? projectQueryDefaults.page,
      pageSize: query.pageSize ?? projectQueryDefaults.pageSize,
      sortBy: query.sortBy ?? projectQueryDefaults.sortBy,
      sortOrder: query.sortOrder ?? projectQueryDefaults.sortOrder,
      keyword: query.keyword,
      projectGroupId: query.projectGroupId,
      responsibleTeamId: query.responsibleTeamId,
      projectManagerUserId: query.projectManagerUserId,
      softwareOwnerUserId: query.softwareOwnerUserId,
      status: query.status,
      priority: query.priority,
    };
  }

  private buildProjectWhere(
    query: NormalizedProjectQuery,
  ): Prisma.ProjectWhereInput {
    return {
      deletedAt: null,
      ...(query.keyword
        ? {
            OR: [
              { projectName: { contains: query.keyword, mode: 'insensitive' } },
              {
                releaseVersion: {
                  contains: query.keyword,
                  mode: 'insensitive',
                },
              },
              { remark: { contains: query.keyword, mode: 'insensitive' } },
            ],
          }
        : {}),
      ...(query.projectGroupId ? { projectGroupId: query.projectGroupId } : {}),
      ...(query.responsibleTeamId
        ? { responsibleTeamId: query.responsibleTeamId }
        : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
      ...(query.projectManagerUserId
        ? {
            assignments: {
              some: {
                role: ProjectAssignmentRole.project_manager,
                userId: query.projectManagerUserId,
              },
            },
          }
        : {}),
      ...(query.softwareOwnerUserId
        ? {
            assignments: {
              some: {
                role: ProjectAssignmentRole.software_owner,
                userId: query.softwareOwnerUserId,
              },
            },
          }
        : {}),
    };
  }

  private validateProjectPayload(
    payload: CreateProjectRequest | UpdateProjectRequest,
  ): void {
    const fieldErrors: Array<{ field: string; message: string }> = [];

    this.validateLocalDate(
      'plannedStartDate',
      payload.plannedStartDate,
      fieldErrors,
    );
    this.validateLocalDate(
      'plannedEndDate',
      payload.plannedEndDate,
      fieldErrors,
    );
    this.validateLocalDate(
      'actualStartDate',
      payload.actualStartDate,
      fieldErrors,
    );
    this.validateLocalDate('actualEndDate', payload.actualEndDate, fieldErrors);

    if (
      payload.plannedStartDate &&
      payload.plannedEndDate &&
      payload.plannedStartDate > payload.plannedEndDate
    ) {
      fieldErrors.push({
        field: 'plannedStartDate',
        message:
          'plannedStartDate must be earlier than or equal to plannedEndDate',
      });
    }

    if (
      payload.actualStartDate &&
      payload.actualEndDate &&
      payload.actualStartDate > payload.actualEndDate
    ) {
      fieldErrors.push({
        field: 'actualStartDate',
        message:
          'actualStartDate must be earlier than or equal to actualEndDate',
      });
    }

    if (payload.status === 'not_started' && payload.progress !== 0) {
      fieldErrors.push({
        field: 'progress',
        message: '未开始状态下项目进度必须为 0',
      });
    }

    if (payload.status === 'in_progress') {
      if (payload.progress < 1 || payload.progress > 99) {
        fieldErrors.push({
          field: 'progress',
          message: '进行中状态下项目进度必须在 1 到 99 之间',
        });
      }

      if (!payload.actualStartDate) {
        fieldErrors.push({
          field: 'actualStartDate',
          message: '进行中状态下必须填写实际开始时间',
        });
      }
    }

    if (payload.status === 'completed') {
      if (payload.progress !== 100) {
        fieldErrors.push({
          field: 'progress',
          message: '已完成状态下项目进度必须为 100',
        });
      }

      if (!payload.actualStartDate) {
        fieldErrors.push({
          field: 'actualStartDate',
          message: '已完成状态下必须填写实际开始时间',
        });
      }

      if (!payload.actualEndDate) {
        fieldErrors.push({
          field: 'actualEndDate',
          message: '已完成状态下必须填写实际结束时间',
        });
      }
    }

    if (!payload.assignments.projectManagerUserId) {
      fieldErrors.push({
        field: 'assignments.projectManagerUserId',
        message: '必须选择项目经理',
      });
    }

    if (!payload.assignments.softwareOwnerUserId) {
      fieldErrors.push({
        field: 'assignments.softwareOwnerUserId',
        message: '必须选择软件负责人',
      });
    }

    const tuples = new Set<string>();
    for (const tuple of this.assignmentTuples(payload.assignments)) {
      const key = `${tuple.userId}:${tuple.role}`;
      if (tuples.has(key)) {
        fieldErrors.push({
          field: 'assignments',
          message: `Duplicate assignment for ${tuple.role}`,
        });
      }
      tuples.add(key);
    }

    if (fieldErrors.length > 0) {
      throw new DomainException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'PROJECT_VALIDATION_ERROR',
        '项目数据校验失败',
        {
          fieldErrors,
        },
      );
    }
  }

  private validateLocalDate(
    field: string,
    value: string | null,
    fieldErrors: Array<{ field: string; message: string }>,
  ): void {
    if (value === null) {
      return;
    }

    if (!localDatePattern.test(value)) {
      fieldErrors.push({
        field,
        message: `${field} must use YYYY-MM-DD format`,
      });
    }
  }

  private async ensureReferenceDataExists(
    payload: CreateProjectRequest | UpdateProjectRequest,
  ): Promise<void> {
    const assignmentUserIds = [
      ...new Set(
        this.assignmentTuples(payload.assignments).map((tuple) => tuple.userId),
      ),
    ];

    const [projectGroup, team, users] = await Promise.all([
      this.prisma.projectGroup.findUnique({
        where: { id: payload.projectGroupId },
      }),
      this.prisma.team.findUnique({ where: { id: payload.responsibleTeamId } }),
      this.prisma.user.findMany({ where: { id: { in: assignmentUserIds } } }),
    ]);

    const fieldErrors: Array<{ field: string; message: string }> = [];

    if (!projectGroup) {
      fieldErrors.push({
        field: 'projectGroupId',
        message: 'projectGroupId does not exist',
      });
    }

    if (!team) {
      fieldErrors.push({
        field: 'responsibleTeamId',
        message: 'responsibleTeamId does not exist',
      });
    }

    if (users.length !== assignmentUserIds.length) {
      fieldErrors.push({
        field: 'assignments',
        message: 'One or more assignment user IDs do not exist',
      });
    }

    if (fieldErrors.length > 0) {
      throw new DomainException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'REFERENCE_DATA_NOT_FOUND',
        '基础数据不存在',
        {
          fieldErrors,
        },
      );
    }
  }

  private async ensureBusinessKeyAvailable(
    payload: CreateProjectRequest | UpdateProjectRequest,
    projectId?: string,
  ): Promise<void> {
    const existing = await this.prisma.project.findFirst({
      where: {
        deletedAt: null,
        projectGroupId: payload.projectGroupId,
        projectName: payload.projectName.trim(),
        releaseVersion: payload.releaseVersion.trim(),
        ...(projectId ? { id: { not: projectId } } : {}),
      },
    });

    if (existing) {
      throw new DomainException(
        HttpStatus.CONFLICT,
        'PROJECT_BUSINESS_KEY_CONFLICT',
        '项目业务主键已存在',
        {
          fieldErrors: [
            { field: 'projectGroupId', message: '与现有有效项目重复' },
            { field: 'projectName', message: '与现有有效项目重复' },
            { field: 'releaseVersion', message: '与现有有效项目重复' },
          ],
        },
      );
    }
  }

  private assignmentTuples(
    assignments: CreateProjectRequest['assignments'],
  ): Array<{ userId: string; role: ProjectAssignmentRole }> {
    return [
      {
        userId: assignments.projectManagerUserId,
        role: ProjectAssignmentRole.project_manager,
      },
      {
        userId: assignments.softwareOwnerUserId,
        role: ProjectAssignmentRole.software_owner,
      },
      ...assignments.softwareParticipantUserIds.map((userId) => ({
        userId,
        role: ProjectAssignmentRole.software_participant,
      })),
      ...assignments.softwareManagerUserIds.map((userId) => ({
        userId,
        role: ProjectAssignmentRole.software_manager,
      })),
    ];
  }

  private async replaceAssignments(
    tx: ProjectTransactionClient,
    projectId: string,
    assignments: CreateProjectRequest['assignments'],
  ): Promise<void> {
    await tx.projectAssignment.deleteMany({ where: { projectId } });
    await tx.projectAssignment.createMany({
      data: this.assignmentTuples(assignments).map((assignment) => ({
        projectId,
        userId: assignment.userId,
        role: assignment.role,
      })),
    });
  }

  private toProjectDetailResponse(
    project: ProjectWithRelations,
  ): ProjectDetailResponse {
    return {
      id: project.id,
      rowVersion: project.rowVersion,
      projectName: project.projectName,
      releaseVersion: project.releaseVersion,
      priority: project.priority,
      status: project.status,
      progress: project.progress,
      plannedStartDate: this.toLocalDateString(project.plannedStartDate),
      plannedEndDate: this.toLocalDateString(project.plannedEndDate),
      actualStartDate: this.toLocalDateString(project.actualStartDate),
      actualEndDate: this.toLocalDateString(project.actualEndDate),
      remark: project.remark,
      projectGroup: this.toLookupOption(
        project.projectGroup.id,
        project.projectGroup.name,
      ),
      responsibleTeam: this.toLookupOption(
        project.responsibleTeam.id,
        project.responsibleTeam.name,
      ),
      assignments: this.toAssignmentsView(project.assignments),
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  private toProjectListItem(project: ProjectWithRelations): ProjectListItem {
    const assignmentsView = this.toAssignmentsView(project.assignments);

    return {
      id: project.id,
      rowVersion: project.rowVersion,
      projectName: project.projectName,
      releaseVersion: project.releaseVersion,
      projectGroupLabel: project.projectGroup.name,
      responsibleTeamLabel: project.responsibleTeam.name,
      projectManagerLabel: assignmentsView.projectManager.label,
      softwareOwnerLabel: assignmentsView.softwareOwner.label,
      priority: project.priority,
      status: project.status,
      progress: project.progress,
      plannedStartDate: this.toLocalDateString(project.plannedStartDate),
      plannedEndDate: this.toLocalDateString(project.plannedEndDate),
      actualStartDate: this.toLocalDateString(project.actualStartDate),
      actualEndDate: this.toLocalDateString(project.actualEndDate),
      updatedAt: project.updatedAt.toISOString(),
    };
  }

  private toAssignmentsView(
    assignments: Array<{
      role: ProjectAssignmentRole;
      user: { id: string; displayName: string };
    }>,
  ): ProjectAssignmentsView {
    const byRole = new Map<
      ProjectAssignmentRole,
      Array<{ id: string; displayName: string }>
    >();

    for (const assignment of assignments) {
      const current = byRole.get(assignment.role) ?? [];
      current.push(assignment.user);
      byRole.set(assignment.role, current);
    }

    const projectManager = byRole.get(
      ProjectAssignmentRole.project_manager,
    )?.[0];
    const softwareOwner = byRole.get(ProjectAssignmentRole.software_owner)?.[0];

    if (!projectManager || !softwareOwner) {
      throw new DomainException(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'PROJECT_ASSIGNMENT_STATE_INVALID',
        '项目人员分配数据不完整',
      );
    }

    return {
      projectManager: this.toLookupOption(
        projectManager.id,
        projectManager.displayName,
      ),
      softwareOwner: this.toLookupOption(
        softwareOwner.id,
        softwareOwner.displayName,
      ),
      softwareParticipants: (
        byRole.get(ProjectAssignmentRole.software_participant) ?? []
      ).map((user) => this.toLookupOption(user.id, user.displayName)),
      softwareManagers: (
        byRole.get(ProjectAssignmentRole.software_manager) ?? []
      ).map((user) => this.toLookupOption(user.id, user.displayName)),
    };
  }

  private toLookupOption(id: string, label: string): LookupOption {
    return { id, label };
  }

  private toDateOrNull(value: string | null): Date | null {
    return value ? new Date(value) : null;
  }

  private toLocalDateString(value: Date | null): string | null {
    return value ? value.toISOString().slice(0, 10) : null;
  }

  private toNullableTrimmed(value: string | null): string | null {
    if (value === null) {
      return null;
    }

    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }

  private rethrowPrismaError(error: unknown): never | void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new DomainException(
        HttpStatus.CONFLICT,
        'PROJECT_CONSTRAINT_CONFLICT',
        '项目持久化冲突',
      );
    }
  }
}

type ProjectWithRelations = Prisma.ProjectGetPayload<{
  include: {
    projectGroup: true;
    responsibleTeam: true;
    assignments: {
      include: { user: true };
    };
  };
}>;
