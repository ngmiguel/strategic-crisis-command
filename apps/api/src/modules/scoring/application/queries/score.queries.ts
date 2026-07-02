import { ScoreListFilters } from '../ports/score.repository';

export class GetScoreQuery {
  constructor(public readonly id: string) {}
}

export class ListScoresQuery {
  constructor(
    public readonly page: number,
    public readonly limit: number,
    public readonly filters: ScoreListFilters,
  ) {}
}
