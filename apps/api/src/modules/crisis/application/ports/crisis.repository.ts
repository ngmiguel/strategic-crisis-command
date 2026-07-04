import { Crisis, CrisisSeverity, CrisisStatus } from '@prisma/client';

export interface CrisisListFilters {
  status?: CrisisStatus;
  severity?: CrisisSeverity;
}

export interface ICrisisRepository {
  create(data: {
    title: string;
    description: string;
    severity: CrisisSeverity;
    commanderId: string;
  }): Promise<Crisis>;
  findById(id: string): Promise<Crisis | null>;
  update(
    id: string,
    data: Partial<{
      title: string;
      description: string;
      severity: CrisisSeverity;
      status: CrisisStatus;
      startedAt: Date | null;
      resolvedAt: Date | null;
    }>,
  ): Promise<Crisis>;
  delete(id: string): Promise<void>;
  findMany(
    filters: CrisisListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: Crisis[]; total: number }>;
}

export const CRISIS_REPOSITORY = Symbol('CRISIS_REPOSITORY');
