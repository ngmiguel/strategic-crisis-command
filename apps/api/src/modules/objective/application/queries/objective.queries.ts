import { ObjectiveStatus } from '@prisma/client';

export class ListObjectivesQuery {
  constructor(
    public readonly page = 1,
    public readonly limit = 20,
    public readonly crisisId?: string,
    public readonly status?: ObjectiveStatus,
    public readonly priority?: number,
  ) {}
}

export class GetObjectiveQuery {
  constructor(public readonly objectiveId: string) {}
}
