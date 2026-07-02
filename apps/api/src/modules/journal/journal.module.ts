import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { JournalCommandHandlers } from './application/commands/handlers/create-journal-entry.handler';
import { JOURNAL_REPOSITORY } from './application/ports/journal.repository';
import { JournalQueryHandlers } from './application/queries/handlers/journal.query-handlers';
import { JournalService } from './domain/services/journal.service';
import { PrismaJournalRepository } from './infrastructure/repositories/journal.repository';
import { JournalController } from './presentation/controllers/journal.controller';

@Module({
  imports: [CqrsModule],
  controllers: [JournalController],
  providers: [
    RolesGuard,
    JournalService,
    ...JournalCommandHandlers,
    ...JournalQueryHandlers,
    {
      provide: JOURNAL_REPOSITORY,
      useClass: PrismaJournalRepository,
    },
  ],
  exports: [JOURNAL_REPOSITORY, JournalService],
})
export class JournalModule {}
