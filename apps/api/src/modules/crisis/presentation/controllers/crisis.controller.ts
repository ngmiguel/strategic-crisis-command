import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { PaginatedResponseDto } from '@shared/application/pagination';
import { Roles } from '@shared/presentation/decorators/auth.decorators';
import { CurrentUser } from '@shared/presentation/decorators/current-user.decorator';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { AuthGuard } from '@nestjs/passport';
import {
  ActivateCrisisCommand,
  CreateCrisisCommand,
  DeleteCrisisCommand,
  PauseCrisisCommand,
  ResolveCrisisCommand,
  UpdateCrisisCommand,
} from '../../application/commands/crisis.commands';
import { CrisisResponseDto } from '../../application/dto/crisis-response.dto';
import { CreateCrisisDto } from '../../application/dto/create-crisis.dto';
import { ListCrisesDto } from '../../application/dto/list-crises.dto';
import { UpdateCrisisDto } from '../../application/dto/update-crisis.dto';
import { GetCrisisByIdQuery, ListCrisesQuery } from '../../application/queries/crisis.queries';

@ApiTags('Crises')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('crises')
export class CrisisController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiCreatedResponse({ type: CrisisResponseDto })
  create(@Body() dto: CreateCrisisDto, @CurrentUser('sub') userId: string) {
    return this.commandBus.execute(
      new CreateCrisisCommand(dto.title, dto.description, dto.severity, userId),
    );
  }

  @Get()
  @ApiOkResponse({ type: CrisisResponseDto, isArray: true })
  list(@Query() query: ListCrisesDto): Promise<PaginatedResponseDto<CrisisResponseDto>> {
    return this.queryBus.execute(
      new ListCrisesQuery(query.page ?? 1, query.limit ?? 20, {
        status: query.status,
        severity: query.severity,
      }),
    );
  }

  @Get(':id')
  @ApiOkResponse({ type: CrisisResponseDto })
  getById(@Param('id', new ParseUUIDPipe()) id: string): Promise<CrisisResponseDto> {
    return this.queryBus.execute(new GetCrisisByIdQuery(id));
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: CrisisResponseDto })
  update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateCrisisDto,
  ): Promise<CrisisResponseDto> {
    return this.commandBus.execute(new UpdateCrisisCommand(id, dto));
  }

  @Patch(':id/activate')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: CrisisResponseDto })
  activate(@Param('id', new ParseUUIDPipe()) id: string): Promise<CrisisResponseDto> {
    return this.commandBus.execute(new ActivateCrisisCommand(id));
  }

  @Patch(':id/pause')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: CrisisResponseDto })
  pause(@Param('id', new ParseUUIDPipe()) id: string): Promise<CrisisResponseDto> {
    return this.commandBus.execute(new PauseCrisisCommand(id));
  }

  @Patch(':id/resolve')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({ type: CrisisResponseDto })
  resolve(@Param('id', new ParseUUIDPipe()) id: string): Promise<CrisisResponseDto> {
    return this.commandBus.execute(new ResolveCrisisCommand(id));
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.COMMANDER, UserRole.ADMIN)
  @ApiOkResponse({
    schema: {
      properties: {
        id: { type: 'string' },
        deleted: { type: 'boolean' },
      },
    },
  })
  remove(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.commandBus.execute(new DeleteCrisisCommand(id));
  }
}
