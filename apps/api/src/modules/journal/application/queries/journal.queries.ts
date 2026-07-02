import { JournalEntryType } from '@prisma/client';

export interface JournalListFilters {
  crisisId?: string;
  type?: JournalEntryType;
  from?: Date;
  to?: Date;
}

export class ListJournalEntriesQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: JournalListFilters,
  ) {}
}
