import type { CrisisEvent, EventType, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateEventPayload {
  crisisId: string;
  incidentId?: string | null;
  type: EventType;
  title: string;
  description: string;
  payload?: Record<string, unknown>;
  probability?: number | null;
}

export interface EventListFilters {
  crisisId?: string;
  incidentId?: string;
  type?: EventType;
  search?: string;
}

export const eventApi = {
  create(payload: CreateEventPayload): Promise<CrisisEvent> {
    return apiClient.post<CrisisEvent>('/events', payload);
  },

  list(params: ListQuery<EventListFilters> = {}): Promise<PaginatedResponse<CrisisEvent>> {
    return apiClient.get<PaginatedResponse<CrisisEvent>>('/events', { query: params });
  },

  getById(id: string): Promise<CrisisEvent> {
    return apiClient.get<CrisisEvent>(`/events/${id}`);
  },
};
