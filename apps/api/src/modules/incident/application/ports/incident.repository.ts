import { CrisisSeverity, Incident, IncidentStatus, IncidentType } from '@prisma/client';

export interface IncidentListFilters {
  crisisId?: string;
  type?: IncidentType;
  status?: IncidentStatus;
  severity?: CrisisSeverity;
}

export interface IIncidentRepository {
  create(data: {
    crisisId: string;
    title: string;
    description: string;
    type: IncidentType;
    severity: CrisisSeverity;
    latitude: number;
    longitude: number;
    impactScore: number;
  }): Promise<Incident>;
  findById(id: string): Promise<Incident | null>;
  update(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      severity: CrisisSeverity;
      latitude: number;
      longitude: number;
      impactScore: number;
      status: IncidentStatus;
    }>,
  ): Promise<Incident>;
  findMany(
    filters: IncidentListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: Incident[]; total: number }>;
}

export const INCIDENT_REPOSITORY = Symbol('INCIDENT_REPOSITORY');
