import type { PaginatedResponse, Simulation } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface StartSimulationPayload {
  crisisId: string;
  eventProbability?: number;
}

export interface SimulationListFilters {
  crisisId?: string;
  status?: 'IDLE' | 'RUNNING' | 'PAUSED' | 'COMPLETED' | 'FAILED';
}

export const simulationApi = {
  start(payload: StartSimulationPayload): Promise<Simulation> {
    return apiClient.post<Simulation>('/simulations/start', payload);
  },

  pause(id: string): Promise<Simulation> {
    return apiClient.post<Simulation>(`/simulations/${id}/pause`);
  },

  resume(id: string): Promise<Simulation> {
    return apiClient.post<Simulation>(`/simulations/${id}/resume`);
  },

  stop(id: string): Promise<Simulation> {
    return apiClient.post<Simulation>(`/simulations/${id}/stop`);
  },

  list(params: ListQuery<SimulationListFilters> = {}): Promise<PaginatedResponse<Simulation>> {
    return apiClient.get<PaginatedResponse<Simulation>>('/simulations', { query: params });
  },

  getById(id: string): Promise<Simulation> {
    return apiClient.get<Simulation>(`/simulations/${id}`);
  },
};
