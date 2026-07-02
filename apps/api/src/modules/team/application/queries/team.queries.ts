import { TeamStatus } from '@prisma/client';

export class ListTeamsQuery {
  constructor(
    public readonly page = 1,
    public readonly limit = 20,
    public readonly status?: TeamStatus,
    public readonly name?: string,
    public readonly specialty?: string,
  ) {}
}

export class GetTeamQuery {
  constructor(public readonly teamId: string) {}
}
