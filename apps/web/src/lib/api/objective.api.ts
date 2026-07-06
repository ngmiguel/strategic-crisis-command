import type { Objective, ObjectiveStatus, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateObjectivePayload {
  crisisId: string;
  title: string;
  description: string;
  priority: number;
  targetValue: number;
  deadline?: string | null;
}

export interface UpdateObjectivePayload {
  title?: string;
  description?: string;
  priority?: number;
  targetValue?: number;
  currentValue?: number;
  deadline?: string | null;
  status?: ObjectiveStatus;
}

export interface UpdateProgressPayload {
  currentValue: number;
}

export interface ObjectiveListFilters {
  crisisId?: string;
  status?: ObjectiveStatus;
  priority?: number;
  search?: string;
}

export const objectiveApi = {
  create(payload: CreateObjectivePayload): Promise<Objective> {
    return apiClient.post<Objective>('/objectives', payload);
  },

  list(params: ListQuery<ObjectiveListFilters> = {}): Promise<PaginatedResponse<Objective>> {
    return apiClient.get<PaginatedResponse<Objective>>('/objectives', { query: params });
  },

  getById(id: string): Promise<Objective> {
    return apiClient.get<Objective>(`/objectives/${id}`);
  },

  update(id: string, payload: UpdateObjectivePayload): Promise<Objective> {
    return apiClient.patch<Objective>(`/objectives/${id}`, payload);
  },

  delete(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/objectives/${id}`);
  },

  updateProgress(id: string, payload: UpdateProgressPayload): Promise<Objective> {
    return apiClient.patch<Objective>(`/objectives/${id}/progress`, payload);
  },

  complete(id: string): Promise<Objective> {
    return apiClient.post<Objective>(`/objectives/${id}/complete`);
  },

  fail(id: string): Promise<Objective> {
    return apiClient.post<Objective>(`/objectives/${id}/fail`);
  },
};
