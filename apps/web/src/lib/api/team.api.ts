import type { PaginatedResponse, Team, TeamStatus } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateTeamPayload {
  name: string;
  specialty: string;
  capacity: number;
  efficiency: number;
}

export interface UpdateTeamPayload {
  name?: string;
  specialty?: string;
  capacity?: number;
  efficiency?: number;
  status?: TeamStatus;
  latitude?: number | null;
  longitude?: number | null;
}

export interface DeployTeamPayload {
  crisisId: string;
  incidentId?: string;
  latitude?: number;
  longitude?: number;
}

export interface RecallTeamPayload {
  crisisId: string;
  reason?: string;
}

export interface TeamStatusPayload {
  status: TeamStatus;
}

export interface TeamListFilters {
  status?: TeamStatus;
  specialty?: string;
  search?: string;
}

export const teamApi = {
  create(payload: CreateTeamPayload): Promise<Team> {
    return apiClient.post<Team>('/teams', payload);
  },

  list(params: ListQuery<TeamListFilters> = {}): Promise<PaginatedResponse<Team>> {
    return apiClient.get<PaginatedResponse<Team>>('/teams', { query: params });
  },

  getById(id: string): Promise<Team> {
    return apiClient.get<Team>(`/teams/${id}`);
  },

  update(id: string, payload: UpdateTeamPayload): Promise<Team> {
    return apiClient.patch<Team>(`/teams/${id}`, payload);
  },

  delete(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/teams/${id}`);
  },

  deploy(id: string, payload: DeployTeamPayload): Promise<Team> {
    return apiClient.post<Team>(`/teams/${id}/deploy`, payload);
  },

  recall(id: string, payload: RecallTeamPayload): Promise<Team> {
    return apiClient.post<Team>(`/teams/${id}/recall`, payload);
  },

  updateStatus(id: string, payload: TeamStatusPayload): Promise<Team> {
    return apiClient.patch<Team>(`/teams/${id}/status`, payload);
  },
};
