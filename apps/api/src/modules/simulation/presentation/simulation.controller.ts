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
import { SimulationStatus } from '@prisma/client';
import { IsNumber, IsOptional, IsString, Max, Min } from 'class-validator';
import {
  PauseSimulationCommand,
  ResumeSimulationCommand,
  StartSimulationCommand,
  StartSimulationInput,
  StopSimulationCommand,
} from '../application/simulation.commands';
import {
  GetSimulationQuery,
  ListSimulationsFilter,
  ListSimulationsQuery,
} from '../application/simulation.queries';

class StartSimulationDto implements StartSimulationInput {
  @IsString()
  crisisId!: string;

  @IsString()
  userId!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  eventProbability?: number;
}

@Controller('simulations')
export class SimulationController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('start')
  start(@Body() body: StartSimulationDto) {
    return this.commandBus.execute(new StartSimulationCommand(body));
  }

  @Patch(':id/pause')
  pause(@Param('id') simulationId: string) {
    return this.commandBus.execute(new PauseSimulationCommand(simulationId));
  }

  @Patch(':id/resume')
  resume(@Param('id') simulationId: string) {
    return this.commandBus.execute(new ResumeSimulationCommand(simulationId));
  }

  @Patch(':id/stop')
  stop(@Param('id') simulationId: string) {
    return this.commandBus.execute(new StopSimulationCommand(simulationId));
  }

  @Get(':id')
  getSimulation(@Param('id') simulationId: string) {
    return this.queryBus.execute(new GetSimulationQuery(simulationId));
  }

  @Get()
  listSimulations(
    @Query('crisisId') crisisId?: string,
    @Query('userId') userId?: string,
    @Query('status', new ParseEnumPipe(SimulationStatus, { optional: true }))
    status?: SimulationStatus,
    @Query('page', new ParseIntPipe({ optional: true })) page?: number,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const filter: ListSimulationsFilter = {
      crisisId,
      userId,
      status,
      page,
      limit,
    };

    return this.queryBus.execute(new ListSimulationsQuery(filter));
  }
}
