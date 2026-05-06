import { Test, type TestingModule } from '@nestjs/testing';
import type { DashboardSummaryResponse } from '@project-management/contracts';
import { ProjectQueryDto } from './dto/project-query.dto';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  let getDashboardSummary: jest.MockedFunction<
    ProjectsService['getDashboardSummary']
  >;

  beforeEach(async () => {
    const summary: DashboardSummaryResponse = {
      overview: {
        totalProjects: 1,
        inProgressProjects: 1,
        completedProjects: 0,
        highPriorityProjects: 0,
      },
      statusDistribution: [{ status: 'in_progress', count: 1 }],
      priorityDistribution: [{ priority: 'medium', count: 1 }],
      progressSeries: [],
      managerDistribution: [],
      employeeWorkloads: [],
      projectList: {
        page: 1,
        pageSize: 20,
        total: 0,
        items: [],
      },
    };

    getDashboardSummary = jest
      .fn()
      .mockResolvedValue(summary) as jest.MockedFunction<
      ProjectsService['getDashboardSummary']
    >;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        {
          provide: ProjectsService,
          useValue: { getDashboardSummary },
        },
      ],
    }).compile();

    controller = module.get(ProjectsController);
  });

  it('delegates dashboard summary requests to the service', async () => {
    const query = new ProjectQueryDto();

    await expect(controller.getDashboardSummary(query)).resolves.toEqual({
      overview: {
        totalProjects: 1,
        inProgressProjects: 1,
        completedProjects: 0,
        highPriorityProjects: 0,
      },
      statusDistribution: [{ status: 'in_progress', count: 1 }],
      priorityDistribution: [{ priority: 'medium', count: 1 }],
      progressSeries: [],
      managerDistribution: [],
      employeeWorkloads: [],
      projectList: {
        page: 1,
        pageSize: 20,
        total: 0,
        items: [],
      },
    });
    expect(getDashboardSummary).toHaveBeenCalledWith(query);
  });
});
