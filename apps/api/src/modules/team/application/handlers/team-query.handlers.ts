import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { TeamRepository } from '../../infrastructure/team.repository';
import { GetTeamQuery, ListTeamsQuery } from '../queries/team.queries';

@QueryHandler(ListTeamsQuery)
export class ListTeamsHandler implements IQueryHandler<ListTeamsQuery> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(query: ListTeamsQuery) {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.teamRepository.list(
      {
        status: query.status,
        name: query.name,
        specialty: query.specialty,
      },
      skip,
      take,
    );

    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

@QueryHandler(GetTeamQuery)
export class GetTeamHandler implements IQueryHandler<GetTeamQuery> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(query: GetTeamQuery) {
    const team = await this.teamRepository.findById(query.teamId);
    if (!team) {
      throw new NotFoundException(`Team ${query.teamId} not found`);
    }

    return team;
  }
}

export const TeamQueryHandlers = [ListTeamsHandler, GetTeamHandler];
