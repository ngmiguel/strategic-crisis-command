import { EventType } from '@prisma/client';

export class GetEventByIdQuery {
  constructor(public readonly id: string) {}
}

export class ListEventsQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: {
      crisisId?: string;
      incidentId?: string;
      type?: EventType;
    },
  ) {}
}
