import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { IReplayRepository, ReplayListFilters } from '../../application/ports/replay.repository';

@Injectable()
export class PrismaReplayRepository implements IReplayRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Parameters<IReplayRepository['create']>[0]) {
    return this.prisma.replay.create({ data });
  }

  findById(id: string) {
    return this.prisma.replay.findUnique({ where: { id } });
  }

  update(id: string, data: Parameters<IReplayRepository['update']>[1]) {
    return this.prisma.replay.update({ where: { id }, data });
  }

  async findMany(filters: ReplayListFilters, pagination: { skip: number; take: number }) {
    const where = {
      ...(filters.simulationId ? { simulationId: filters.simulationId } : {}),
      ...(filters.userId ? { userId: filters.userId } : {}),
      ...(filters.status ? { status: filters.status } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.replay.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.replay.count({ where }),
    ]);

    return { data, total };
  }

  findSnapshots(simulationId: string) {
    return this.prisma.simulationSnapshot.findMany({
      where: { simulationId },
      orderBy: { tickNumber: 'asc' },
    });
  }

  findFirstSnapshot(simulationId: string) {
    return this.prisma.simulationSnapshot.findFirst({
      where: { simulationId },
      orderBy: { tickNumber: 'asc' },
    });
  }

  findSnapshotAtTick(simulationId: string, tickNumber: number) {
    return this.prisma.simulationSnapshot.findFirst({
      where: { simulationId, tickNumber },
    });
  }

  async findNextSnapshot(simulationId: string, currentTick: number, step: number) {
    const targetTick = currentTick + step;
    const target = await this.findSnapshotAtTick(simulationId, targetTick);
    if (target) {
      return target;
    }

    return this.prisma.simulationSnapshot.findFirst({
      where: { simulationId, tickNumber: { gt: currentTick } },
      orderBy: { tickNumber: 'asc' },
    });
  }
}
