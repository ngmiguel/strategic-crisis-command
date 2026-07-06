import type { Crisis, CrisisSeverity, CrisisStatus, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateCrisisPayload {
  title: string;
  description: string;
  severity: CrisisSeverity;
  commanderId: string;
}

export interface UpdateCrisisPayload {
  title?: string;
  description?: string;
  severity?: CrisisSeverity;
  commanderId?: string;
  status?: CrisisStatus;
}

export interface CrisisListFilters {
  status?: CrisisStatus;
  severity?: CrisisSeverity;
  commanderId?: string;
  search?: string;
}

export const crisisApi = {
  create(payload: CreateCrisisPayload): Promise<Crisis> {
    return apiClient.post<Crisis>('/crises', payload);
  },

  list(params: ListQuery<CrisisListFilters> = {}): Promise<PaginatedResponse<Crisis>> {
    return apiClient.get<PaginatedResponse<Crisis>>('/crises', { query: params });
  },

  getById(id: string): Promise<Crisis> {
    return apiClient.get<Crisis>(`/crises/${id}`);
  },

  update(id: string, payload: UpdateCrisisPayload): Promise<Crisis> {
    return apiClient.patch<Crisis>(`/crises/${id}`, payload);
  },

  delete(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/crises/${id}`);
  },

  activate(id: string): Promise<Crisis> {
    return apiClient.post<Crisis>(`/crises/${id}/activate`);
  },

  pause(id: string): Promise<Crisis> {
    return apiClient.post<Crisis>(`/crises/${id}/pause`);
  },

  resolve(id: string): Promise<Crisis> {
    return apiClient.post<Crisis>(`/crises/${id}/resolve`);
  },
};
