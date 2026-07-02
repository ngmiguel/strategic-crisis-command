import { CrisisSeverity, Incident, IncidentStatus, IncidentType } from '@prisma/client';

export class CreateIncidentCommand {
  constructor(
    public readonly crisisId: string,
    public readonly title: string,
    public readonly description: string,
    public readonly type: IncidentType,
    public readonly severity: CrisisSeverity,
    public readonly latitude: number,
    public readonly longitude: number,
    public readonly impactScore: number,
  ) {}
}

export class UpdateIncidentCommand {
  constructor(
    public readonly id: string,
    public readonly payload: {
      title?: string;
      description?: string;
      severity?: CrisisSeverity;
      latitude?: number;
      longitude?: number;
      impactScore?: number;
    },
  ) {}
}

export class AcknowledgeIncidentCommand {
  constructor(public readonly id: string) {}
}

export class UpdateIncidentStatusCommand {
  constructor(
    public readonly id: string,
    public readonly status: IncidentStatus,
  ) {}
}

export class ResolveIncidentCommand {
  constructor(public readonly id: string) {}
}

export type IncidentMutationResult = Incident;
