import { TeamStatus } from '@prisma/client';

export class CreateTeamCommand {
  constructor(
    public readonly name: string,
    public readonly specialty: string,
    public readonly status?: TeamStatus,
    public readonly capacity?: number,
    public readonly efficiency?: number,
  ) {}
}

export class DeployTeamCommand {
  constructor(
    public readonly teamId: string,
    public readonly latitude: number,
    public readonly longitude: number,
  ) {}
}

export class RecallTeamCommand {
  constructor(public readonly teamId: string) {}
}

export class UpdateTeamStatusCommand {
  constructor(
    public readonly teamId: string,
    public readonly status: TeamStatus,
  ) {}
}

export class UpdateTeamCommand {
  constructor(
    public readonly teamId: string,
    public readonly payload: {
      name?: string;
      specialty?: string;
      status?: TeamStatus;
      capacity?: number;
      efficiency?: number;
      latitude?: number;
      longitude?: number;
    },
  ) {}
}
