import { Controller, Get, Param, ParseUUIDPipe, Post, Query, UseGuards } from '@nestjs/common';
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
import { PaginatedResponseDto } from '@shared/application/pagination';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { CalculateScoreCommand } from '../../application/commands/calculate-score.command';
import { ListScoresDto } from '../../application/dto/list-scores.dto';
import { ScoreResponseDto } from '../../application/dto/score-response.dto';
import { GetScoreQuery, ListScoresQuery } from '../../application/queries/score.queries';

@ApiTags('Scoring')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('scores')
export class ScoringController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('calculate/:crisisId')
  @ApiOperation({ summary: 'Calculate a score for a crisis' })
  @ApiCreatedResponse({ type: ScoreResponseDto })
  calculate(@Param('crisisId', new ParseUUIDPipe()) crisisId: string): Promise<ScoreResponseDto> {
    return this.commandBus.execute(new CalculateScoreCommand(crisisId));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get score by id' })
  @ApiOkResponse({ type: ScoreResponseDto })
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<ScoreResponseDto> {
    return this.queryBus.execute(new GetScoreQuery(id));
  }

  @Get()
  @ApiOperation({ summary: 'List scores with pagination' })
  @ApiOkResponse({ type: ScoreResponseDto, isArray: true })
  list(@Query() query: ListScoresDto): Promise<PaginatedResponseDto<ScoreResponseDto>> {
    return this.queryBus.execute(
      new ListScoresQuery(query.page ?? 1, query.limit ?? 20, {
        crisisId: query.crisisId,
      }),
    );
  }
}
