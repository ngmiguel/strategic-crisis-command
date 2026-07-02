import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import {
  IIncidentRepository,
  IncidentListFilters,
} from '../../application/ports/incident.repository';

@Injectable()
export class PrismaIncidentRepository implements IIncidentRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: {
    crisisId: string;
    title: string;
    description: string;
    type: import('@prisma/client').IncidentType;
    severity: import('@prisma/client').CrisisSeverity;
    latitude: number;
    longitude: number;
    impactScore: number;
  }) {
    return this.prisma.incident.create({ data });
  }

  findById(id: string) {
    return this.prisma.incident.findUnique({ where: { id } });
  }

  update(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      severity: import('@prisma/client').CrisisSeverity;
      latitude: number;
      longitude: number;
      impactScore: number;
      status: import('@prisma/client').IncidentStatus;
    }>,
  ) {
    return this.prisma.incident.update({ where: { id }, data });
  }

  async findMany(filters: IncidentListFilters, pagination: { skip: number; take: number }) {
    const where = {
      ...(filters.crisisId ? { crisisId: filters.crisisId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.severity ? { severity: filters.severity } : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.incident.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.incident.count({ where }),
    ]);

    return { data, total };
  }
}
