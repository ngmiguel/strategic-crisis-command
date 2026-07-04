import { Crisis, CrisisSeverity } from '@prisma/client';

export class CreateCrisisCommand {
  constructor(
    public readonly title: string,
    public readonly description: string,
    public readonly severity: CrisisSeverity,
    public readonly commanderId: string,
  ) {}
}

export class UpdateCrisisCommand {
  constructor(
    public readonly id: string,
    public readonly payload: {
      title?: string;
      description?: string;
      severity?: CrisisSeverity;
    },
  ) {}
}

export class DeleteCrisisCommand {
  constructor(public readonly id: string) {}
}

export class ActivateCrisisCommand {
  constructor(public readonly id: string) {}
}

export class PauseCrisisCommand {
  constructor(public readonly id: string) {}
}

export class ResolveCrisisCommand {
  constructor(public readonly id: string) {}
}

export type CrisisMutationResult = Crisis;
