import { CrisisEvent, EventType } from '@prisma/client';

export interface EventListFilters {
  crisisId?: string;
  incidentId?: string;
  type?: EventType;
}

export interface IEventRepository {
  create(data: {
    crisisId: string;
    incidentId?: string;
    type: EventType;
    title: string;
    description: string;
    payload: Record<string, unknown>;
    probability?: number;
    occurredAt?: Date;
  }): Promise<CrisisEvent>;
  findById(id: string): Promise<CrisisEvent | null>;
  findMany(
    filters: EventListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: CrisisEvent[]; total: number }>;
}

export const EVENT_REPOSITORY = Symbol('EVENT_REPOSITORY');
