import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { CrisisListFilters, ICrisisRepository } from '../../application/ports/crisis.repository';

@Injectable()
export class PrismaCrisisRepository implements ICrisisRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: {
    title: string;
    description: string;
    severity: import('@prisma/client').CrisisSeverity;
    commanderId: string;
  }) {
    return this.prisma.crisis.create({ data });
  }

  findById(id: string) {
    return this.prisma.crisis.findUnique({ where: { id } });
  }

  update(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      severity: import('@prisma/client').CrisisSeverity;
      status: import('@prisma/client').CrisisStatus;
      startedAt: Date | null;
      resolvedAt: Date | null;
    }>,
  ) {
    return this.prisma.crisis.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    await this.prisma.crisis.delete({ where: { id } });
  }

  async findMany(filters: CrisisListFilters, pagination: { skip: number; take: number }) {
    const where = {
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.severity ? { severity: filters.severity } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.crisis.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.crisis.count({ where }),
    ]);

    return { data, total };
  }
}
