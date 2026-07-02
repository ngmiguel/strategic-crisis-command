import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import {
  CreateTeamDto,
  DeployTeamDto,
  ListTeamsQueryDto,
  UpdateTeamDto,
  UpdateTeamStatusDto,
} from './dto/team.dto';
import {
  CreateTeamCommand,
  DeployTeamCommand,
  RecallTeamCommand,
  UpdateTeamCommand,
  UpdateTeamStatusCommand,
} from './application/commands/team.commands';
import { GetTeamQuery, ListTeamsQuery } from './application/queries/team.queries';

@ApiTags('Teams')
@ApiBearerAuth()
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('teams')
export class TeamController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create team' })
  create(@Body() dto: CreateTeamDto) {
    return this.commandBus.execute(
      new CreateTeamCommand(dto.name, dto.specialty, dto.status, dto.capacity, dto.efficiency),
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update team fields' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateTeamDto) {
    return this.commandBus.execute(new UpdateTeamCommand(id, dto));
  }

  @Post(':id/deploy')
  @ApiOperation({ summary: 'Deploy team with location' })
  deploy(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: DeployTeamDto) {
    return this.commandBus.execute(new DeployTeamCommand(id, dto.latitude, dto.longitude));
  }

  @Post(':id/recall')
  @ApiOperation({ summary: 'Recall team' })
  recall(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commandBus.execute(new RecallTeamCommand(id));
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update team status' })
  updateStatus(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateTeamStatusDto) {
    return this.commandBus.execute(new UpdateTeamStatusCommand(id, dto.status));
  }

  @Get()
  @ApiOperation({ summary: 'List teams' })
  list(@Query() query: ListTeamsQueryDto) {
    return this.queryBus.execute(
      new ListTeamsQuery(
        query.page ?? 1,
        query.limit ?? 20,
        query.status,
        query.name,
        query.specialty,
      ),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get team by id' })
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.queryBus.execute(new GetTeamQuery(id));
  }
}
