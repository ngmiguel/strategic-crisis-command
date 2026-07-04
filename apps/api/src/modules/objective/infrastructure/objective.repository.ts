import { Injectable } from '@nestjs/common';
import { Objective, Prisma } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

type ObjectiveFilters = {
  crisisId?: string;
  status?: Prisma.ObjectiveWhereInput['status'];
  priority?: number;
};

@Injectable()
export class ObjectiveRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.ObjectiveCreateInput): Promise<Objective> {
    return this.prisma.objective.create({ data });
  }

  update(objectiveId: string, data: Prisma.ObjectiveUpdateInput): Promise<Objective> {
    return this.prisma.objective.update({
      where: { id: objectiveId },
      data,
    });
  }

  findById(objectiveId: string): Promise<Objective | null> {
    return this.prisma.objective.findUnique({
      where: { id: objectiveId },
    });
  }

  async list(
    filters: ObjectiveFilters,
    skip: number,
    take: number,
  ): Promise<{ data: Objective[]; total: number }> {
    const where: Prisma.ObjectiveWhereInput = {
      crisisId: filters.crisisId,
      status: filters.status,
      priority: filters.priority,
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.objective.findMany({
        where,
        skip,
        take,
        orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      }),
      this.prisma.objective.count({ where }),
    ]);

    return { data, total };
  }

  async crisisExists(crisisId: string): Promise<boolean> {
    const crisis = await this.prisma.crisis.findUnique({
      where: { id: crisisId },
      select: { id: true },
    });
    return Boolean(crisis);
  }
}
