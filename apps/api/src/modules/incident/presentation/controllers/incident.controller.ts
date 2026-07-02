import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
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
import {
  AcknowledgeIncidentCommand,
  CreateIncidentCommand,
  ResolveIncidentCommand,
  UpdateIncidentCommand,
  UpdateIncidentStatusCommand,
} from '../../application/commands/incident.commands';
import { CreateIncidentDto } from '../../application/dto/create-incident.dto';
import { IncidentResponseDto } from '../../application/dto/incident-response.dto';
import { ListIncidentsDto } from '../../application/dto/list-incidents.dto';
import {
  UpdateIncidentDto,
  UpdateIncidentStatusDto,
} from '../../application/dto/update-incident.dto';
import {
  GetIncidentByIdQuery,
  ListIncidentsQuery,
} from '../../application/queries/incident.queries';

@ApiTags('Incidents')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('incidents')
export class IncidentController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiCreatedResponse({ type: IncidentResponseDto })
  create(@Body() dto: CreateIncidentDto): Promise<IncidentResponseDto> {
    return this.commandBus.execute(
      new CreateIncidentCommand(
        dto.crisisId,
        dto.title,
        dto.description,
        dto.type,
        dto.severity,
        dto.latitude,
        dto.longitude,
        dto.impactScore,
      ),
    );
  }

  @Get()
  @ApiOkResponse({ type: IncidentResponseDto, isArray: true })
  list(@Query() query: ListIncidentsDto): Promise<PaginatedResponseDto<IncidentResponseDto>> {
    return this.queryBus.execute(
      new ListIncidentsQuery(query.page ?? 1, query.limit ?? 20, {
        crisisId: query.crisisId,
        type: query.type,
        status: query.status,
        severity: query.severity,
      }),
    );
  }

  @Get(':id')
  @ApiOkResponse({ type: IncidentResponseDto })
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<IncidentResponseDto> {
    return this.queryBus.execute(new GetIncidentByIdQuery(id));
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: IncidentResponseDto })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateIncidentDto,
  ): Promise<IncidentResponseDto> {
    return this.commandBus.execute(new UpdateIncidentCommand(id, dto));
  }

  @Patch(':id/acknowledge')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: IncidentResponseDto })
  acknowledge(@Param('id', new ParseUUIDPipe()) id: string): Promise<IncidentResponseDto> {
    return this.commandBus.execute(new AcknowledgeIncidentCommand(id));
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: IncidentResponseDto })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateIncidentStatusDto,
  ): Promise<IncidentResponseDto> {
    return this.commandBus.execute(new UpdateIncidentStatusCommand(id, dto.status));
  }

  @Patch(':id/resolve')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: IncidentResponseDto })
  resolve(@Param('id', new ParseUUIDPipe()) id: string): Promise<IncidentResponseDto> {
    return this.commandBus.execute(new ResolveIncidentCommand(id));
  }
}
