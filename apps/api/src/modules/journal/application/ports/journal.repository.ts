import { JournalEntry, JournalEntryType, Prisma } from '@prisma/client';

export interface JournalEntryListFilters {
  crisisId?: string;
  type?: JournalEntryType;
  from?: Date;
  to?: Date;
}

export interface IJournalRepository {
  create(data: {
    crisisId: string;
    userId?: string;
    type: JournalEntryType;
    message: string;
    metadata?: Prisma.InputJsonValue;
    createdAt?: Date;
  }): Promise<JournalEntry>;
  findMany(
    filters: JournalEntryListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: JournalEntry[]; total: number }>;
}

export const JOURNAL_REPOSITORY = Symbol('JOURNAL_REPOSITORY');
