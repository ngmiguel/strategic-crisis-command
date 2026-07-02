import { Injectable } from '@nestjs/common';
import { Prisma, Team } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

type TeamFilters = {
  status?: Prisma.TeamWhereInput['status'];
  name?: string;
  specialty?: string;
};

@Injectable()
export class TeamRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Prisma.TeamCreateInput): Promise<Team> {
    return this.prisma.team.create({ data });
  }

  update(teamId: string, data: Prisma.TeamUpdateInput): Promise<Team> {
    return this.prisma.team.update({
      where: { id: teamId },
      data,
    });
  }

  findById(teamId: string): Promise<Team | null> {
    return this.prisma.team.findUnique({
      where: { id: teamId },
    });
  }

  async list(
    filters: TeamFilters,
    skip: number,
    take: number,
  ): Promise<{ data: Team[]; total: number }> {
    const where: Prisma.TeamWhereInput = {
      status: filters.status,
      ...(filters.name
        ? {
            name: {
              contains: filters.name,
              mode: 'insensitive',
            },
          }
        : {}),
      ...(filters.specialty
        ? {
            specialty: {
              contains: filters.specialty,
              mode: 'insensitive',
            },
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.team.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.team.count({ where }),
    ]);

    return { data, total };
  }
}
