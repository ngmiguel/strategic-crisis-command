import { Injectable } from '@nestjs/common';
import { Prisma, Resource, ResourceAllocation } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

type ResourceFilters = {
  type?: Prisma.ResourceWhereInput['type'];
  status?: Prisma.ResourceWhereInput['status'];
  name?: string;
};

@Injectable()
export class ResourceRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.ResourceCreateInput): Promise<Resource> {
    return this.prisma.resource.create({ data });
  }

  update(id: string, data: Prisma.ResourceUpdateInput): Promise<Resource> {
    return this.prisma.resource.update({ where: { id }, data });
  }

  findById(id: string): Promise<Resource | null> {
    return this.prisma.resource.findUnique({
      where: { id },
      include: { allocations: true },
    });
  }

  async list(
    filters: ResourceFilters,
    skip: number,
    take: number,
  ): Promise<{ data: Resource[]; total: number }> {
    const where: Prisma.ResourceWhereInput = {
      type: filters.type,
      status: filters.status,
      ...(filters.name
        ? {
            name: {
              contains: filters.name,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.resource.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.resource.count({ where }),
    ]);

    return { data, total };
  }

  async createAllocation(
    data: Prisma.ResourceAllocationUncheckedCreateInput,
  ): Promise<ResourceAllocation> {
    return this.prisma.resourceAllocation.create({ data });
  }

  findAllocationById(id: string): Promise<ResourceAllocation | null> {
    return this.prisma.resourceAllocation.findUnique({ where: { id } });
  }

  deleteAllocation(id: string): Promise<ResourceAllocation> {
    return this.prisma.resourceAllocation.delete({ where: { id } });
  }

  async sumAllocatedQuantity(resourceId: string): Promise<number> {
    const aggregate = await this.prisma.resourceAllocation.aggregate({
      where: { resourceId },
      _sum: { quantity: true },
    });

    return aggregate._sum.quantity ?? 0;
  }

  async crisisExists(crisisId: string): Promise<boolean> {
    const crisis = await this.prisma.crisis.findUnique({
      where: { id: crisisId },
      select: { id: true },
    });
    return Boolean(crisis);
  }

  async teamExists(teamId: string): Promise<boolean> {
    const team = await this.prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true },
    });
    return Boolean(team);
  }
}
