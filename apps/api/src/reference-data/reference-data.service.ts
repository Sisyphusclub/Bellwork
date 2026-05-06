import { Injectable } from '@nestjs/common';
import type {
  LookupQuery,
  LookupResponse,
} from '@project-management/contracts';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReferenceDataService {
  constructor(private readonly prisma: PrismaService) {}

  async getProjectGroups(query: LookupQuery): Promise<LookupResponse> {
    const page = Math.max(query.page ?? 1, 1);
    const pageSize = Math.min(Math.max(query.pageSize ?? 20, 1), 100);
    const keyword = query.keyword?.trim();

    const where = keyword
      ? {
          name: {
            contains: keyword,
            mode: 'insensitive' as const,
          },
        }
      : undefined;

    const [items, total] = await Promise.all([
      this.prisma.projectGroup.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.projectGroup.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items: items.map((item) => ({ id: item.id, label: item.name })),
    };
  }

  async getTeams(query: LookupQuery): Promise<LookupResponse> {
    const page = Math.max(query.page ?? 1, 1);
    const pageSize = Math.min(Math.max(query.pageSize ?? 20, 1), 100);
    const keyword = query.keyword?.trim();

    const where = keyword
      ? {
          name: {
            contains: keyword,
            mode: 'insensitive' as const,
          },
        }
      : undefined;

    const [items, total] = await Promise.all([
      this.prisma.team.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.team.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items: items.map((item) => ({ id: item.id, label: item.name })),
    };
  }

  async getUsers(query: LookupQuery): Promise<LookupResponse> {
    const page = Math.max(query.page ?? 1, 1);
    const pageSize = Math.min(Math.max(query.pageSize ?? 20, 1), 100);
    const keyword = query.keyword?.trim();

    const where = keyword
      ? {
          displayName: {
            contains: keyword,
            mode: 'insensitive' as const,
          },
        }
      : undefined;

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { displayName: 'asc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      page,
      pageSize,
      total,
      items: items.map((item) => ({ id: item.id, label: item.displayName })),
    };
  }
}
