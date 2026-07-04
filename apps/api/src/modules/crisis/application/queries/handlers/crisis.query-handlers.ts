import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { getPaginationParams, PaginatedResponseDto } from '@shared/application/pagination';
import { CrisisResponseDto } from '../../dto/crisis-response.dto';
import { CRISIS_REPOSITORY, ICrisisRepository } from '../../ports/crisis.repository';
import { GetCrisisByIdQuery, ListCrisesQuery } from '../crisis.queries';

@Injectable()
@QueryHandler(GetCrisisByIdQuery)
export class GetCrisisByIdHandler implements IQueryHandler<GetCrisisByIdQuery> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(query: GetCrisisByIdQuery): Promise<CrisisResponseDto> {
    const crisis = await this.crisisRepository.findById(query.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${query.id} not found.`);
    }

    return crisis;
  }
}

@Injectable()
@QueryHandler(ListCrisesQuery)
export class ListCrisesHandler implements IQueryHandler<ListCrisesQuery> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(query: ListCrisesQuery): Promise<PaginatedResponseDto<CrisisResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.crisisRepository.findMany(query.filters, {
      skip,
      take,
    });
    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

export const CrisisQueryHandlers = [GetCrisisByIdHandler, ListCrisesHandler];
