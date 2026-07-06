import { apiClient } from './client';

export interface HealthStatus {
  status: 'ok' | 'degraded' | 'down' | string;
  message?: string;
  version?: string;
  uptime?: number;
}

export const healthApi = {
  check(): Promise<HealthStatus> {
    return apiClient.get<HealthStatus>('/health', { auth: false, retryOnUnauthorized: false });
  },
};
