import { CrisisEvent, EventType } from '@prisma/client';

export class CreateEventCommand {
  constructor(
    public readonly crisisId: string,
    public readonly incidentId: string | undefined,
    public readonly type: EventType,
    public readonly title: string,
    public readonly description: string,
    public readonly payload: Record<string, unknown>,
    public readonly probability: number | undefined,
    public readonly occurredAt: Date | undefined,
  ) {}
}

export type EventMutationResult = CrisisEvent;
