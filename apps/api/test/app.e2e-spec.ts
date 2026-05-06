import { type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { DashboardSummaryResponse } from '@project-management/contracts';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { ProjectsService } from '../src/projects/projects.service';
import { ReferenceDataService } from '../src/reference-data/reference-data.service';

describe('Project routes (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const summary: DashboardSummaryResponse = {
      overview: {
        totalProjects: 0,
        inProgressProjects: 0,
        completedProjects: 0,
        highPriorityProjects: 0,
      },
      statusDistribution: [],
      priorityDistribution: [],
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

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({ $connect: jest.fn(), $disconnect: jest.fn() })
      .overrideProvider(ProjectsService)
      .useValue({ getDashboardSummary: jest.fn().mockResolvedValue(summary) })
      .overrideProvider(ReferenceDataService)
      .useValue({
        getProjectGroups: jest.fn(),
        getTeams: jest.fn(),
        getUsers: jest.fn(),
      })
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET /project-dashboard/summary returns dashboard summary', () => {
    return request(app.getHttpServer())
      .get('/project-dashboard/summary')
      .expect(200)
      .expect((response) => {
        const body = response.body as unknown as DashboardSummaryResponse;

        expect(body.overview.totalProjects).toBe(0);
        expect(body.projectList.items).toEqual([]);
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
