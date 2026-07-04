import { ReplayStatus } from '@prisma/client';

export interface ListReplaysFilters {
  simulationId?: string;
  userId?: string;
  status?: ReplayStatus;
}

export class GetReplayQuery {
  constructor(public readonly replayId: string) {}
}

export class ListReplaysQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: ListReplaysFilters,
  ) {}
}
