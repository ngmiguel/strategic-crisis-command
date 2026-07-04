import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { getPaginationParams, PaginatedResponseDto } from '@shared/application/pagination';
import { IncidentResponseDto } from '../../dto/incident-response.dto';
import { IIncidentRepository, INCIDENT_REPOSITORY } from '../../ports/incident.repository';
import { GetIncidentByIdQuery, ListIncidentsQuery } from '../incident.queries';

@Injectable()
@QueryHandler(GetIncidentByIdQuery)
export class GetIncidentByIdHandler implements IQueryHandler<GetIncidentByIdQuery> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(query: GetIncidentByIdQuery): Promise<IncidentResponseDto> {
    const incident = await this.incidentRepository.findById(query.id);
    if (!incident) {
      throw new NotFoundException(`Incident ${query.id} not found.`);
    }

    return incident;
  }
}

@Injectable()
@QueryHandler(ListIncidentsQuery)
export class ListIncidentsHandler implements IQueryHandler<ListIncidentsQuery> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(query: ListIncidentsQuery): Promise<PaginatedResponseDto<IncidentResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.incidentRepository.findMany(query.filters, {
      skip,
      take,
    });
    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

export const IncidentQueryHandlers = [GetIncidentByIdHandler, ListIncidentsHandler];
