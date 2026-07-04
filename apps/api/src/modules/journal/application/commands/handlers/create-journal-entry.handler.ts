import { Injectable } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JournalService } from '../../../domain/services/journal.service';
import { CreateJournalEntryCommand } from '../create-journal-entry.command';

@Injectable()
@CommandHandler(CreateJournalEntryCommand)
export class CreateJournalEntryHandler implements ICommandHandler<CreateJournalEntryCommand> {
  constructor(private readonly journalService: JournalService) {}

  execute(command: CreateJournalEntryCommand) {
    return this.journalService.appendEntry({
      crisisId: command.crisisId,
      userId: command.userId,
      type: command.type,
      message: command.message,
      metadata: command.metadata,
    });
  }
}

export const JournalCommandHandlers = [CreateJournalEntryHandler];
