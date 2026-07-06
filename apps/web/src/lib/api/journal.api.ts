import type { JournalEntry, JournalEntryType, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateJournalEntryPayload {
  crisisId: string;
  type: JournalEntryType;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface JournalListFilters {
  crisisId?: string;
  type?: JournalEntryType;
}

export const journalApi = {
  create(payload: CreateJournalEntryPayload): Promise<JournalEntry> {
    return apiClient.post<JournalEntry>('/journal', payload);
  },

  list(params: ListQuery<JournalListFilters> = {}): Promise<PaginatedResponse<JournalEntry>> {
    return apiClient.get<PaginatedResponse<JournalEntry>>('/journal', { query: params });
  },
};
