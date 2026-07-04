import { CrisisSeverity, IncidentStatus, IncidentType } from '@prisma/client';

export class GetIncidentByIdQuery {
  constructor(public readonly id: string) {}
}

export class ListIncidentsQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: {
      crisisId?: string;
      type?: IncidentType;
      status?: IncidentStatus;
      severity?: CrisisSeverity;
    },
  ) {}
}
