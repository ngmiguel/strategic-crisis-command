import { CrisisSeverity, CrisisStatus } from '@prisma/client';

export class GetCrisisByIdQuery {
  constructor(public readonly id: string) {}
}

export class ListCrisesQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: {
      status?: CrisisStatus;
      severity?: CrisisSeverity;
    },
  ) {}
}
