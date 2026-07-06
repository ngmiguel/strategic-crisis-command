import type { PaginatedResponse, Replay } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface StartReplayPayload {
  simulationId: string;
}

export interface ReplayListFilters {
  simulationId?: string;
  status?: 'PENDING' | 'PLAYING' | 'PAUSED' | 'COMPLETED';
}

export const replayApi = {
  start(payload: StartReplayPayload): Promise<Replay> {
    return apiClient.post<Replay>('/replays/start', payload);
  },

  play(id: string): Promise<Replay> {
    return apiClient.post<Replay>(`/replays/${id}/play`);
  },

  pause(id: string): Promise<Replay> {
    return apiClient.post<Replay>(`/replays/${id}/pause`);
  },

  complete(id: string): Promise<Replay> {
    return apiClient.post<Replay>(`/replays/${id}/complete`);
  },

  list(params: ListQuery<ReplayListFilters> = {}): Promise<PaginatedResponse<Replay>> {
    return apiClient.get<PaginatedResponse<Replay>>('/replays', { query: params });
  },

  getById(id: string): Promise<Replay> {
    return apiClient.get<Replay>(`/replays/${id}`);
  },
};
