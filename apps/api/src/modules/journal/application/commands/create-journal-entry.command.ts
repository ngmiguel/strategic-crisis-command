import { JournalEntryType, Prisma } from '@prisma/client';

export class CreateJournalEntryCommand {
  constructor(
    public readonly crisisId: string,
    public readonly type: JournalEntryType,
    public readonly message: string,
    public readonly userId?: string,
    public readonly metadata?: Prisma.InputJsonValue,
  ) {}
}
