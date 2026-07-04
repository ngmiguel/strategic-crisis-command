import { Injectable } from '@nestjs/common';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import {
  IJournalRepository,
  JournalEntryListFilters,
} from '../../application/ports/journal.repository';

@Injectable()
export class PrismaJournalRepository implements IJournalRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: Parameters<IJournalRepository['create']>[0]) {
    return this.prisma.journalEntry.create({ data });
  }

  async findMany(
    filters: JournalEntryListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: import('@prisma/client').JournalEntry[]; total: number }> {
    const where = {
      ...(filters.crisisId ? { crisisId: filters.crisisId } : {}),
      ...(filters.type ? { type: filters.type } : {}),
      ...(filters.from || filters.to
        ? {
            createdAt: {
              ...(filters.from ? { gte: filters.from } : {}),
              ...(filters.to ? { lte: filters.to } : {}),
            },
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.journalEntry.findMany({
        where,
        skip: pagination.skip,
        take: pagination.take,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.journalEntry.count({ where }),
    ]);

    return { data, total };
  }
}
