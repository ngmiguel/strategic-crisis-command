import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { EventListFilters, IEventRepository } from '../../application/ports/event.repository';

@Injectable()
export class PrismaEventRepository implements IEventRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: {
    crisisId: string;
    incidentId?: string;
    type: import('@prisma/client').EventType;
    title: string;
    description: string;
    payload: Record<string, unknown>;
    probability?: number;
    occurredAt?: Date;
  }) {
    return this.prisma.crisisEvent.create({
      data: {
        crisisId: data.crisisId,
        incidentId: data.incidentId ?? null,
        type: data.type,
        title: data.title,
        description: data.description,
        payload: data.payload as Prisma.InputJsonValue,
        probability: data.probability ?? null,
        occurredAt: data.occurredAt ?? new Date(),
      },
    });
  }

  findById(id: string) {
    return this.prisma.crisisEvent.findUnique({ where: { id } });
  }

  async findMany(filters: EventListFilters, pagination: { skip: number; take: number }) {
    const where = {
      ...(filters.crisisId ? { crisisId: filters.crisisId } : {}),
      ...(filters.incidentId ? { incidentId: filters.incidentId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.crisisEvent.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { occurredAt: 'desc' },
      }),
      this.prisma.crisisEvent.count({ where }),
    ]);

    return { data, total };
  }
}
