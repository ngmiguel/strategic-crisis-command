import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { DecisionOutcome, DecisionType } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import {
  MakeDecisionCommand,
  MakeDecisionInput,
  ResolveDecisionCommand,
  ResolveDecisionInput,
} from '../application/decision.commands';
import {
  GetDecisionQuery,
  ListDecisionsFilter,
  ListDecisionsQuery,
} from '../application/decision.queries';

class MakeDecisionDto implements MakeDecisionInput {
  @IsString()
  crisisId!: string;

  @IsOptional()
  @IsString()
  incidentId?: string;

  @IsString()
  userId!: string;

  @IsOptional()
  @IsString()
  teamId?: string;

  @IsEnum(DecisionType)
  type!: DecisionType;

  @IsString()
  title!: string;

  @IsString()
  description!: string;
}

class ResolveDecisionDto implements ResolveDecisionInput {
  decisionId!: string;

  @IsEnum(DecisionOutcome)
  outcome!: DecisionOutcome;

  @IsOptional()
  @IsNumber()
  costImpact?: number;

  @IsOptional()
  @IsNumber()
  timeImpact?: number;

  @IsOptional()
  @IsNumber()
  resourceImpact?: number;

  @IsOptional()
  @IsNumber()
  performanceImpact?: number;
}

@Controller('decisions')
export class DecisionController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  makeDecision(@Body() body: MakeDecisionDto) {
    return this.commandBus.execute(new MakeDecisionCommand(body));
  }

  @Patch(':id/resolve')
  resolveDecision(@Param('id') id: string, @Body() body: Omit<ResolveDecisionDto, 'decisionId'>) {
    return this.commandBus.execute(new ResolveDecisionCommand({ ...body, decisionId: id }));
  }

  @Get(':id')
  getDecision(@Param('id') id: string) {
    return this.queryBus.execute(new GetDecisionQuery(id));
  }

  @Get()
  listDecisions(
    @Query('crisisId') crisisId?: string,
    @Query('userId') userId?: string,
    @Query('outcome', new ParseEnumPipe(DecisionOutcome, { optional: true }))
    outcome?: DecisionOutcome,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const filter: ListDecisionsFilter = {
      crisisId,
      userId,
      outcome,
      page,
      limit,
    };

    return this.queryBus.execute(new ListDecisionsQuery(filter));
  }
}
