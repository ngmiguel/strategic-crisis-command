import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { getPaginationParams, PaginatedResponseDto } from '@shared/application/pagination';
import { EventResponseDto } from '../../dto/event-response.dto';
import { EVENT_REPOSITORY, IEventRepository } from '../../ports/event.repository';
import { GetEventByIdQuery, ListEventsQuery } from '../event.queries';

@Injectable()
@QueryHandler(GetEventByIdQuery)
export class GetEventByIdHandler implements IQueryHandler<GetEventByIdQuery> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
  ) {}

  async execute(query: GetEventByIdQuery): Promise<EventResponseDto> {
    const event = await this.eventRepository.findById(query.id);
    if (!event) {
      throw new NotFoundException(`Event ${query.id} not found.`);
    }

    return event as EventResponseDto;
  }
}

@Injectable()
@QueryHandler(ListEventsQuery)
export class ListEventsHandler implements IQueryHandler<ListEventsQuery> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
  ) {}

  async execute(query: ListEventsQuery): Promise<PaginatedResponseDto<EventResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.eventRepository.findMany(query.filters, {
      skip,
      take,
    });
    return new PaginatedResponseDto(data as EventResponseDto[], total, query.page, query.limit);
  }
}

export const EventQueryHandlers = [GetEventByIdHandler, ListEventsHandler];
