import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import {
  CompleteObjectiveDto,
  CreateObjectiveDto,
  FailObjectiveDto,
  ListObjectivesQueryDto,
  UpdateObjectiveProgressDto,
} from './dto/objective.dto';
import {
  CompleteObjectiveCommand,
  CreateObjectiveCommand,
  FailObjectiveCommand,
  UpdateObjectiveProgressCommand,
} from './application/commands/objective.commands';
import { GetObjectiveQuery, ListObjectivesQuery } from './application/queries/objective.queries';

@ApiTags('Objectives')
@ApiBearerAuth()
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('objectives')
export class ObjectiveController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create objective' })
  create(@Body() dto: CreateObjectiveDto) {
    return this.commandBus.execute(
      new CreateObjectiveCommand(
        dto.crisisId,
        dto.title,
        dto.description,
        dto.status,
        dto.priority,
        dto.targetValue,
        dto.currentValue,
        dto.deadline,
      ),
    );
  }

  @Patch(':id/progress')
  @ApiOperation({ summary: 'Update objective progress' })
  updateProgress(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateObjectiveProgressDto,
  ) {
    return this.commandBus.execute(new UpdateObjectiveProgressCommand(id, dto.currentValue));
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Complete objective' })
  complete(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: CompleteObjectiveDto) {
    return this.commandBus.execute(new CompleteObjectiveCommand(id, dto.currentValue));
  }

  @Post(':id/fail')
  @ApiOperation({ summary: 'Fail objective' })
  fail(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: FailObjectiveDto) {
    return this.commandBus.execute(new FailObjectiveCommand(id, dto.reason));
  }

  @Get()
  @ApiOperation({ summary: 'List objectives' })
  list(@Query() query: ListObjectivesQueryDto) {
    return this.queryBus.execute(
      new ListObjectivesQuery(
        query.page ?? 1,
        query.limit ?? 20,
        query.crisisId,
        query.status,
        query.priority,
      ),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get objective by id' })
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.queryBus.execute(new GetObjectiveQuery(id));
  }
}
