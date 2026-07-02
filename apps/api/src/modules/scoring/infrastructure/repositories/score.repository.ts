import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { IScoreRepository, ScoreListFilters } from '../../application/ports/score.repository';

@Injectable()
export class PrismaScoreRepository implements IScoreRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Parameters<IScoreRepository['create']>[0]) {
    return this.prisma.score.create({ data });
  }

  findById(id: string) {
    return this.prisma.score.findUnique({ where: { id } });
  }

  async findMany(filters: ScoreListFilters, pagination: { skip: number; take: number }) {
    const where = {
      ...(filters.crisisId ? { crisisId: filters.crisisId } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.score.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { calculatedAt: 'desc' },
      }),
      this.prisma.score.count({ where }),
    ]);

    return { data, total };
  }
}
