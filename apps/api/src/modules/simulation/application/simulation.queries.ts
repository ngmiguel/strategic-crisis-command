import { Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { SimulationStatus } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

export interface ListSimulationsFilter {
  crisisId?: string;
  userId?: string;
  status?: SimulationStatus;
  page?: number;
  limit?: number;
}

export class GetSimulationQuery {
  constructor(public readonly simulationId: string) {}
}

export class ListSimulationsQuery {
  constructor(public readonly filter: ListSimulationsFilter) {}
}

@Injectable()
@QueryHandler(GetSimulationQuery)
export class GetSimulationHandler implements IQueryHandler<GetSimulationQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetSimulationQuery) {
    const simulation = await this.prisma.simulation.findUnique({
      where: { id: query.simulationId },
      include: {
        snapshots: {
          orderBy: { tickNumber: 'desc' },
          take: 20,
        },
      },
    });

    if (!simulation) {
      throw new NotFoundException(`Simulation ${query.simulationId} was not found`);
    }

    return simulation;
  }
}

@Injectable()
@QueryHandler(ListSimulationsQuery)
export class ListSimulationsHandler implements IQueryHandler<ListSimulationsQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: ListSimulationsQuery) {
    const { filter } = query;
    const page = Math.max(filter.page ?? 1, 1);
    const limit = Math.min(Math.max(filter.limit ?? 20, 1), 100);
    const skip = (page - 1) * limit;

    const where = {
      crisisId: filter.crisisId,
      userId: filter.userId,
      status: filter.status,
    };

    const [items, total] = await Promise.all([
      this.prisma.simulation.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.simulation.count({ where }),
    ]);

    return {
      items,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }
}
