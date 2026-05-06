import type { ProjectDetailResponse } from '@project-management/contracts';
import { PrismaService } from '../prisma/prisma.service';
import { ProjectsService } from './projects.service';

type MockUser = {
  id: string;
  displayName: string;
};

describe('ProjectsService', () => {
  describe('importProjects', () => {
    it('maps imported software manager and developers into project assignments', async () => {
      const users = new Map<string, MockUser>();
      const prisma = {
        projectGroup: {
          findFirst: jest
            .fn()
            .mockResolvedValue({ id: 'group-1', name: '默认项目组' }),
        },
        team: {
          findFirst: jest
            .fn()
            .mockResolvedValue({ id: 'team-1', name: '默认团队' }),
        },
        user: {
          findFirst: jest.fn(
            async (args: { where: { displayName: string } }) =>
              users.get(args.where.displayName) ?? null,
          ),
          create: jest.fn(
            async (args: { data: { displayName: string } }) => {
              const user = {
                id: `user-${users.size + 1}`,
                displayName: args.data.displayName,
              };
              users.set(user.displayName, user);
              return user;
            },
          ),
        },
        project: {
          findFirst: jest.fn().mockResolvedValue(null),
        },
      };
      const service = new ProjectsService(prisma as unknown as PrismaService);
      const createProject = jest
        .spyOn(service, 'createProject')
        .mockResolvedValue({ id: 'project-1' } as ProjectDetailResponse);

      const result = await service.importProjects({
        rows: [
          {
            rowIndex: 2,
            projectName: 'Excel 导入项目',
            managerName: '赵经理',
            softwareOwnerName: '赵经理',
            softwareDeveloperNames: ['赵经理', '张三', '李四', '张三'],
            priority: 'high',
            status: 'in_progress',
            progress: 30,
            releaseVersion: 'v1.0.0',
          },
        ],
      });

      expect(result.successCount).toBe(1);
      expect(createProject).toHaveBeenCalledWith(
        expect.objectContaining({
          projectName: 'Excel 导入项目',
          assignments: expect.objectContaining({
            projectManagerUserId: 'user-1',
            softwareOwnerUserId: 'user-1',
            softwareParticipantUserIds: ['user-2', 'user-3'],
            softwareManagerUserIds: [],
          }),
        }),
      );
    });

    it('updates an existing imported project so repeated Excel imports can refresh developers', async () => {
      const users = new Map<string, MockUser>();
      const prisma = {
        projectGroup: {
          findFirst: jest
            .fn()
            .mockResolvedValue({ id: 'group-1', name: '默认项目组' }),
        },
        team: {
          findFirst: jest
            .fn()
            .mockResolvedValue({ id: 'team-1', name: '默认团队' }),
        },
        user: {
          findFirst: jest.fn(
            async (args: { where: { displayName: string } }) =>
              users.get(args.where.displayName) ?? null,
          ),
          create: jest.fn(
            async (args: { data: { displayName: string } }) => {
              const user = {
                id: `user-${users.size + 1}`,
                displayName: args.data.displayName,
              };
              users.set(user.displayName, user);
              return user;
            },
          ),
        },
        project: {
          findFirst: jest
            .fn()
            .mockResolvedValue({ id: 'project-1', rowVersion: 7 }),
        },
      };
      const service = new ProjectsService(prisma as unknown as PrismaService);
      const createProject = jest.spyOn(service, 'createProject');
      const updateProject = jest
        .spyOn(service, 'updateProject')
        .mockResolvedValue({ id: 'project-1' } as ProjectDetailResponse);

      const result = await service.importProjects({
        rows: [
          {
            rowIndex: 2,
            projectName: 'Excel 导入项目',
            managerName: '赵经理',
            softwareOwnerName: '赵经理',
            softwareDeveloperNames: ['赵经理', '张三'],
            releaseVersion: 'v1.0.0',
          },
        ],
      });

      expect(result.results[0]?.message).toBe('更新成功');
      expect(createProject).not.toHaveBeenCalled();
      expect(updateProject).toHaveBeenCalledWith(
        'project-1',
        expect.objectContaining({
          rowVersion: 7,
          assignments: expect.objectContaining({
            projectManagerUserId: 'user-1',
            softwareOwnerUserId: 'user-1',
            softwareParticipantUserIds: ['user-2'],
          }),
        }),
      );
    });
  });
});
