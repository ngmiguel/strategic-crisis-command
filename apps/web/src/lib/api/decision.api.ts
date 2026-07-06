import type { Decision, DecisionOutcome, DecisionType, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface MakeDecisionPayload {
  crisisId: string;
  incidentId?: string | null;
  teamId?: string | null;
  type: DecisionType;
  title: string;
  description: string;
}

export interface ResolveDecisionPayload {
  outcome: DecisionOutcome;
  costImpact?: number;
  timeImpact?: number;
  resourceImpact?: number;
  performanceImpact?: number;
}

export interface DecisionListFilters {
  crisisId?: string;
  incidentId?: string;
  teamId?: string;
  type?: DecisionType;
  outcome?: DecisionOutcome;
  search?: string;
}

export const decisionApi = {
  make(payload: MakeDecisionPayload): Promise<Decision> {
    return apiClient.post<Decision>('/decisions', payload);
  },

  resolve(id: string, payload: ResolveDecisionPayload): Promise<Decision> {
    return apiClient.post<Decision>(`/decisions/${id}/resolve`, payload);
  },

  list(params: ListQuery<DecisionListFilters> = {}): Promise<PaginatedResponse<Decision>> {
    return apiClient.get<PaginatedResponse<Decision>>('/decisions', { query: params });
  },

  getById(id: string): Promise<Decision> {
    return apiClient.get<Decision>(`/decisions/${id}`);
  },
};
