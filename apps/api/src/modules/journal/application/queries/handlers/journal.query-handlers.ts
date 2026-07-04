import { Inject, Injectable } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { JournalEntryResponseDto } from '../../dto/journal-entry-response.dto';
import { IJournalRepository, JOURNAL_REPOSITORY } from '../../ports/journal.repository';
import { ListJournalEntriesQuery } from '../journal.queries';

@Injectable()
@QueryHandler(ListJournalEntriesQuery)
export class ListJournalEntriesHandler implements IQueryHandler<ListJournalEntriesQuery> {
  constructor(
    @Inject(JOURNAL_REPOSITORY)
    private readonly journalRepository: IJournalRepository,
  ) {}

  async execute(
    query: ListJournalEntriesQuery,
  ): Promise<PaginatedResponseDto<JournalEntryResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.journalRepository.findMany(query.filters, {
      skip,
      take,
    });
    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

export const JournalQueryHandlers = [ListJournalEntriesHandler];
