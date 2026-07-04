import { Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { DecisionOutcome } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

export interface ListDecisionsFilter {
  crisisId?: string;
  userId?: string;
  outcome?: DecisionOutcome;
  page?: number;
  limit?: number;
}

export class GetDecisionQuery {
  constructor(public readonly decisionId: string) {}
}

export class ListDecisionsQuery {
  constructor(public readonly filter: ListDecisionsFilter) {}
}

@Injectable()
@QueryHandler(GetDecisionQuery)
export class GetDecisionHandler implements IQueryHandler<GetDecisionQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: GetDecisionQuery) {
    const decision = await this.prisma.decision.findUnique({
      where: { id: query.decisionId },
      include: {
        incident: true,
        team: true,
      },
    });

    if (!decision) {
      throw new NotFoundException(`Decision ${query.decisionId} was not found`);
    }

    return decision;
  }
}

@Injectable()
@QueryHandler(ListDecisionsQuery)
export class ListDecisionsHandler implements IQueryHandler<ListDecisionsQuery> {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: ListDecisionsQuery) {
    const { filter } = query;
    const page = Math.max(filter.page ?? 1, 1);
    const limit = Math.min(Math.max(filter.limit ?? 20, 1), 100);
    const skip = (page - 1) * limit;

    const where = {
      crisisId: filter.crisisId,
      userId: filter.userId,
      outcome: filter.outcome,
    };

    const [items, total] = await Promise.all([
      this.prisma.decision.findMany({
        where,
        orderBy: { decidedAt: 'desc' },
        include: { incident: true, team: true },
        skip,
        take: limit,
      }),
      this.prisma.decision.count({ where }),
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
