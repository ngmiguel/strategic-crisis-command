import { NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { ResourceRepository } from '../../infrastructure/resource.repository';
import { GetResourceQuery, ListResourcesQuery } from '../queries/resource.queries';

@QueryHandler(ListResourcesQuery)
export class ListResourcesHandler implements IQueryHandler<ListResourcesQuery> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(query: ListResourcesQuery) {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.resourceRepository.list(
      {
        type: query.type,
        status: query.status,
        name: query.name,
      },
      skip,
      take,
    );

    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

@QueryHandler(GetResourceQuery)
export class GetResourceHandler implements IQueryHandler<GetResourceQuery> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(query: GetResourceQuery) {
    const resource = await this.resourceRepository.findById(query.id);

    if (!resource) {
      throw new NotFoundException(`Resource ${query.id} not found`);
    }

    return resource;
  }
}

export const ResourceQueryHandlers = [ListResourcesHandler, GetResourceHandler];
