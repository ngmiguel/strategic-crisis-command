import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import {
  AllocateResourceDto,
  CreateResourceDto,
  DeallocateResourceDto,
  ListResourcesQueryDto,
  UpdateResourceDto,
} from './dto/resource.dto';
import {
  AllocateResourceCommand,
  CreateResourceCommand,
  DeallocateResourceCommand,
  UpdateResourceCommand,
} from './application/commands/resource.commands';
import { GetResourceQuery, ListResourcesQuery } from './application/queries/resource.queries';

@ApiTags('Resources')
@ApiBearerAuth()
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('resources')
export class ResourceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a resource' })
  create(@Body() dto: CreateResourceDto) {
    return this.commandBus.execute(
      new CreateResourceCommand(
        dto.name,
        dto.type,
        dto.status,
        dto.quantity,
        dto.maxQuantity,
        dto.unitCost,
      ),
    );
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a resource' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateResourceDto) {
    return this.commandBus.execute(new UpdateResourceCommand(id, dto));
  }

  @Post(':id/allocate')
  @ApiOperation({ summary: 'Allocate resource to crisis/team' })
  allocate(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: AllocateResourceDto) {
    return this.commandBus.execute(
      new AllocateResourceCommand(id, dto.crisisId, dto.teamId, dto.quantity),
    );
  }

  @Post('allocations/:allocationId/deallocate')
  @ApiOperation({ summary: 'Deallocate resource allocation' })
  deallocate(
    @Param('allocationId', new ParseUUIDPipe()) allocationId: string,
    @Body() dto: DeallocateResourceDto,
  ) {
    return this.commandBus.execute(new DeallocateResourceCommand(allocationId, dto.quantity));
  }

  @Get()
  @ApiOperation({ summary: 'List resources' })
  list(@Query() query: ListResourcesQueryDto) {
    return this.queryBus.execute(
      new ListResourcesQuery(
        query.page ?? 1,
        query.limit ?? 20,
        query.type,
        query.status,
        query.name,
      ),
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resource by id' })
  getById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.queryBus.execute(new GetResourceQuery(id));
  }
}
