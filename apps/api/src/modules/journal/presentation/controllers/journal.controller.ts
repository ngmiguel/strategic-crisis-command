import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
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
import { CreateJournalEntryCommand } from '../../application/commands/create-journal-entry.command';
import { CreateJournalEntryDto } from '../../application/dto/create-journal-entry.dto';
import { JournalEntryResponseDto } from '../../application/dto/journal-entry-response.dto';
import { ListJournalEntriesDto } from '../../application/dto/list-journal-entries.dto';
import { ListJournalEntriesQuery } from '../../application/queries/journal.queries';

@ApiTags('Journal')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles(UserRole.COMMANDER, UserRole.ADMIN, UserRole.OPERATOR)
@Controller('journal')
export class JournalController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create journal entry' })
  @ApiCreatedResponse({ type: JournalEntryResponseDto })
  create(@Body() dto: CreateJournalEntryDto): Promise<JournalEntryResponseDto> {
    return this.commandBus.execute(
      new CreateJournalEntryCommand(dto.crisisId, dto.type, dto.message, dto.userId, dto.metadata),
    );
  }

  @Get()
  @ApiOperation({ summary: 'List journal entries' })
  @ApiOkResponse({ type: JournalEntryResponseDto, isArray: true })
  list(
    @Query() query: ListJournalEntriesDto,
  ): Promise<PaginatedResponseDto<JournalEntryResponseDto>> {
    return this.queryBus.execute(
      new ListJournalEntriesQuery(query.page ?? 1, query.limit ?? 20, {
        crisisId: query.crisisId,
        type: query.type,
        from: query.from ? new Date(query.from) : undefined,
        to: query.to ? new Date(query.to) : undefined,
      }),
    );
  }
}
