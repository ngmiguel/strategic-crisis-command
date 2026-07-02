import { Score } from '@prisma/client';

export interface ScoreListFilters {
  crisisId?: string;
}

export interface IScoreRepository {
  create(data: {
    crisisId: string;
    efficiencyScore: number;
    costScore: number;
    speedScore: number;
    overallScore: number;
    totalCost: number;
    totalTime: number;
    decisionsCount: number;
    calculatedAt: Date;
  }): Promise<Score>;
  findById(id: string): Promise<Score | null>;
  findMany(
    filters: ScoreListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: Score[]; total: number }>;
}

export const SCORE_REPOSITORY = Symbol('SCORE_REPOSITORY');
