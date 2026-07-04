import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { ObjectiveRepository } from '../../infrastructure/objective.repository';
import { GetObjectiveQuery, ListObjectivesQuery } from '../queries/objective.queries';

@QueryHandler(ListObjectivesQuery)
export class ListObjectivesHandler implements IQueryHandler<ListObjectivesQuery> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(query: ListObjectivesQuery) {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.objectiveRepository.list(
      {
        crisisId: query.crisisId,
        status: query.status,
        priority: query.priority,
      },
      skip,
      take,
    );

    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

@QueryHandler(GetObjectiveQuery)
export class GetObjectiveHandler implements IQueryHandler<GetObjectiveQuery> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(query: GetObjectiveQuery) {
    const objective = await this.objectiveRepository.findById(query.objectiveId);
    if (!objective) {
      throw new NotFoundException(`Objective ${query.objectiveId} not found`);
    }

    return objective;
  }
}

export const ObjectiveQueryHandlers = [ListObjectivesHandler, GetObjectiveHandler];
