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
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { PaginatedResponseDto } from '@shared/application/pagination';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { CreateEventCommand } from '../../application/commands/event.commands';
import { CreateEventDto } from '../../application/dto/create-event.dto';
import { EventResponseDto } from '../../application/dto/event-response.dto';
import { ListEventsDto } from '../../application/dto/list-events.dto';
import { GetEventByIdQuery, ListEventsQuery } from '../../application/queries/event.queries';

@ApiTags('Events')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('events')
export class EventController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiCreatedResponse({ type: EventResponseDto })
  create(@Body() dto: CreateEventDto): Promise<EventResponseDto> {
    return this.commandBus.execute(
      new CreateEventCommand(
        dto.crisisId,
        dto.incidentId,
        dto.type,
        dto.title,
        dto.description,
        dto.payload,
        dto.probability,
        dto.occurredAt,
      ),
    );
  }

  @Get()
  @ApiOkResponse({ type: EventResponseDto, isArray: true })
  list(@Query() query: ListEventsDto): Promise<PaginatedResponseDto<EventResponseDto>> {
    return this.queryBus.execute(
      new ListEventsQuery(query.page ?? 1, query.limit ?? 20, {
        crisisId: query.crisisId,
        incidentId: query.incidentId,
        type: query.type,
      }),
    );
  }

  @Get(':id')
  @ApiOkResponse({ type: EventResponseDto })
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<EventResponseDto> {
    return this.queryBus.execute(new GetEventByIdQuery(id));
  }
}
