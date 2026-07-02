import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { PaginatedResponseDto } from '@shared/application/pagination';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import {
  CompleteReplayCommand,
  PauseReplayCommand,
  PlayReplayCommand,
  StartReplayCommand,
} from '../../application/commands/replay.commands';
import { ListReplaysDto } from '../../application/dto/list-replays.dto';
import { PlayReplayDto } from '../../application/dto/play-replay.dto';
import { ReplayResponseDto } from '../../application/dto/replay-response.dto';
import { StartReplayDto } from '../../application/dto/start-replay.dto';
import { GetReplayQuery, ListReplaysQuery } from '../../application/queries/replay.queries';

@ApiTags('Replay')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('replays')
export class ReplayController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('start')
  @ApiOperation({ summary: 'Start replay for simulation' })
  @ApiCreatedResponse({ type: ReplayResponseDto })
  start(@Body() dto: StartReplayDto): Promise<ReplayResponseDto> {
    return this.commandBus.execute(new StartReplayCommand(dto.simulationId, dto.userId));
  }

  @Post(':id/play')
  @ApiOperation({ summary: 'Play replay and advance tick' })
  @ApiOkResponse({ type: ReplayResponseDto })
  play(
    @Param('id', new ParseUUIDPipe()) replayId: string,
    @Body() dto: PlayReplayDto,
  ): Promise<ReplayResponseDto> {
    return this.commandBus.execute(new PlayReplayCommand(replayId, dto.step));
  }

  @Post(':id/pause')
  @ApiOperation({ summary: 'Pause replay' })
  @ApiOkResponse({ type: ReplayResponseDto })
  pause(@Param('id', new ParseUUIDPipe()) replayId: string): Promise<ReplayResponseDto> {
    return this.commandBus.execute(new PauseReplayCommand(replayId));
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete replay' })
  @ApiOkResponse({ type: ReplayResponseDto })
  complete(@Param('id', new ParseUUIDPipe()) replayId: string): Promise<ReplayResponseDto> {
    return this.commandBus.execute(new CompleteReplayCommand(replayId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get replay by id' })
  @ApiOkResponse({ type: ReplayResponseDto })
  getById(@Param('id', new ParseUUIDPipe()) replayId: string): Promise<ReplayResponseDto> {
    return this.queryBus.execute(new GetReplayQuery(replayId));
  }

  @Get()
  @ApiOperation({ summary: 'List replays with pagination' })
  @ApiOkResponse({ type: ReplayResponseDto, isArray: true })
  list(@Query() query: ListReplaysDto): Promise<PaginatedResponseDto<ReplayResponseDto>> {
    return this.queryBus.execute(
      new ListReplaysQuery(query.page ?? 1, query.limit ?? 20, {
        simulationId: query.simulationId,
        userId: query.userId,
        status: query.status,
      }),
    );
  }
}
