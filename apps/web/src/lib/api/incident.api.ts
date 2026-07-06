import type { CrisisSeverity, Incident, IncidentStatus, IncidentType, PaginatedResponse } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateIncidentPayload {
  crisisId: string;
  title: string;
  description: string;
  type: IncidentType;
  severity: CrisisSeverity;
  latitude: number;
  longitude: number;
}

export interface UpdateIncidentPayload {
  title?: string;
  description?: string;
  type?: IncidentType;
  severity?: CrisisSeverity;
  latitude?: number;
  longitude?: number;
  status?: IncidentStatus;
  impactScore?: number;
}

export interface IncidentStatusPayload {
  status: IncidentStatus;
}

export interface IncidentListFilters {
  crisisId?: string;
  status?: IncidentStatus;
  type?: IncidentType;
  severity?: CrisisSeverity;
  search?: string;
}

export const incidentApi = {
  create(payload: CreateIncidentPayload): Promise<Incident> {
    return apiClient.post<Incident>('/incidents', payload);
  },

  list(params: ListQuery<IncidentListFilters> = {}): Promise<PaginatedResponse<Incident>> {
    return apiClient.get<PaginatedResponse<Incident>>('/incidents', { query: params });
  },

  getById(id: string): Promise<Incident> {
    return apiClient.get<Incident>(`/incidents/${id}`);
  },

  update(id: string, payload: UpdateIncidentPayload): Promise<Incident> {
    return apiClient.patch<Incident>(`/incidents/${id}`, payload);
  },

  delete(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/incidents/${id}`);
  },

  acknowledge(id: string): Promise<Incident> {
    return apiClient.post<Incident>(`/incidents/${id}/acknowledge`);
  },

  updateStatus(id: string, payload: IncidentStatusPayload): Promise<Incident> {
    return apiClient.patch<Incident>(`/incidents/${id}/status`, payload);
  },

  resolve(id: string): Promise<Incident> {
    return apiClient.post<Incident>(`/incidents/${id}/resolve`);
  },
};
