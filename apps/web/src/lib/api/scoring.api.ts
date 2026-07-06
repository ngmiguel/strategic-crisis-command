import type { PaginatedResponse, Score } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CalculateScorePayload {
  crisisId: string;
}

export interface ScoreListFilters {
  crisisId?: string;
}

export const scoringApi = {
  calculate(payload: CalculateScorePayload): Promise<Score> {
    return apiClient.post<Score>('/scoring/calculate', payload);
  },

  list(params: ListQuery<ScoreListFilters> = {}): Promise<PaginatedResponse<Score>> {
    return apiClient.get<PaginatedResponse<Score>>('/scoring', { query: params });
  },

  getById(id: string): Promise<Score> {
    return apiClient.get<Score>(`/scoring/${id}`);
  },
};
