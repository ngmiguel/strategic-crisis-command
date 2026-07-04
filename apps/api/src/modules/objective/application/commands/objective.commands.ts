import { ObjectiveStatus } from '@prisma/client';

export class CreateObjectiveCommand {
  constructor(
    public readonly crisisId: string,
    public readonly title: string,
    public readonly description: string,
    public readonly status?: ObjectiveStatus,
    public readonly priority?: number,
    public readonly targetValue?: number,
    public readonly currentValue?: number,
    public readonly deadline?: string,
  ) {}
}

export class UpdateObjectiveProgressCommand {
  constructor(
    public readonly objectiveId: string,
    public readonly currentValue: number,
  ) {}
}

export class CompleteObjectiveCommand {
  constructor(
    public readonly objectiveId: string,
    public readonly currentValue?: number,
  ) {}
}

export class FailObjectiveCommand {
  constructor(
    public readonly objectiveId: string,
    public readonly reason?: string,
  ) {}
}
