import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PaginatedResponseDto, getPaginationParams } from '@shared/application/pagination';
import { ReplayResponseDto } from '../../dto/replay-response.dto';
import { IReplayRepository, REPLAY_REPOSITORY } from '../../ports/replay.repository';
import { GetReplayQuery, ListReplaysQuery } from '../replay.queries';

@Injectable()
@QueryHandler(GetReplayQuery)
export class GetReplayHandler implements IQueryHandler<GetReplayQuery> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
  ) {}

  async execute(query: GetReplayQuery): Promise<ReplayResponseDto> {
    const replay = await this.replayRepository.findById(query.replayId);
    if (!replay) {
      throw new NotFoundException(`Replay ${query.replayId} not found.`);
    }

    const snapshot = await this.replayRepository.findSnapshotAtTick(
      replay.simulationId,
      replay.currentTick,
    );

    return {
      ...replay,
      currentSnapshot: snapshot?.state ?? null,
    };
  }
}

@Injectable()
@QueryHandler(ListReplaysQuery)
export class ListReplaysHandler implements IQueryHandler<ListReplaysQuery> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
  ) {}

  async execute(query: ListReplaysQuery): Promise<PaginatedResponseDto<ReplayResponseDto>> {
    const { skip, take } = getPaginationParams(query.page, query.limit);
    const { data, total } = await this.replayRepository.findMany(query.filters, {
      skip,
      take,
    });
    return new PaginatedResponseDto(data, total, query.page, query.limit);
  }
}

export const ReplayQueryHandlers = [GetReplayHandler, ListReplaysHandler];
