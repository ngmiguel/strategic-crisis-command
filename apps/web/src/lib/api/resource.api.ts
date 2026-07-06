import type { PaginatedResponse, Resource, ResourceStatus, ResourceType } from '@/types/api';

import { apiClient, type ListQuery } from './client';

export interface CreateResourcePayload {
  name: string;
  type: ResourceType;
  quantity: number;
  maxQuantity: number;
  unitCost: number;
}

export interface UpdateResourcePayload {
  name?: string;
  type?: ResourceType;
  quantity?: number;
  maxQuantity?: number;
  unitCost?: number;
  status?: ResourceStatus;
}

export interface AllocateResourcePayload {
  crisisId: string;
  incidentId?: string;
  amount: number;
}

export interface DeallocateResourcePayload {
  crisisId: string;
  incidentId?: string;
  amount: number;
}

export interface ResourceListFilters {
  type?: ResourceType;
  status?: ResourceStatus;
  search?: string;
}

export const resourceApi = {
  create(payload: CreateResourcePayload): Promise<Resource> {
    return apiClient.post<Resource>('/resources', payload);
  },

  list(params: ListQuery<ResourceListFilters> = {}): Promise<PaginatedResponse<Resource>> {
    return apiClient.get<PaginatedResponse<Resource>>('/resources', { query: params });
  },

  getById(id: string): Promise<Resource> {
    return apiClient.get<Resource>(`/resources/${id}`);
  },

  update(id: string, payload: UpdateResourcePayload): Promise<Resource> {
    return apiClient.patch<Resource>(`/resources/${id}`, payload);
  },

  delete(id: string): Promise<{ id: string }> {
    return apiClient.delete<{ id: string }>(`/resources/${id}`);
  },

  allocate(id: string, payload: AllocateResourcePayload): Promise<Resource> {
    return apiClient.post<Resource>(`/resources/${id}/allocate`, payload);
  },

  deallocate(id: string, payload: DeallocateResourcePayload): Promise<Resource> {
    return apiClient.post<Resource>(`/resources/${id}/deallocate`, payload);
  },
};
