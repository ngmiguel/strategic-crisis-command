import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { ScoreResponseDto } from '../../dto/score-response.dto';
import { IScoreRepository, SCORE_REPOSITORY } from '../../ports/score.repository';
import { GetScoreQuery, ListScoresQuery } from '../score.queries';

@Injectable()
@QueryHandler(GetScoreQuery)
export class GetScoreHandler implements IQueryHandler<GetScoreQuery> {
  constructor(
    @Inject(SCORE_REPOSITORY)
    private readonly scoreRepository: IScoreRepository,
  ) {}

  async execute(query: GetScoreQuery): Promise<ScoreResponseDto> {
    const score = await this.scoreRepository.findById(query.id);
    if (!score) {
      throw new NotFoundException(`Score ${query.id} not found.`);
    }
    return score;
  }
}

@Injectable()
@QueryHandler(ListScoresQuery)
export class ListScoresHandler implements IQueryHandler<ListScoresQuery> {
  constructor(
    @Inject(SCORE_REPOSITORY)
    private readonly scoreRepository: IScoreRepository,
  ) {}

  async execute(query: ListScoresQuery): Promise<PaginatedResponseDto<ScoreResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.scoreRepository.findMany(query.filters, { skip, take });
    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

export const ScoringQueryHandlers = [GetScoreHandler, ListScoresHandler];
