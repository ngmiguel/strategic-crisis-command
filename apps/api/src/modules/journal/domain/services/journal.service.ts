import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { JournalEntry, JournalEntryType, Prisma } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { IJournalRepository, JOURNAL_REPOSITORY } from '../../application/ports/journal.repository';

export interface AppendJournalEntryInput {
  crisisId: string;
  userId?: string;
  type: JournalEntryType;
  message: string;
  metadata?: Prisma.InputJsonValue;
}

@Injectable()
export class JournalService {
  constructor(
    @Inject(JOURNAL_REPOSITORY)
    private readonly journalRepository: IJournalRepository,
    private readonly prisma: PrismaService,
  ) {}

  async appendEntry(input: AppendJournalEntryInput): Promise<JournalEntry> {
    const [crisis, user] = await Promise.all([
      this.prisma.crisis.findUnique({
        where: { id: input.crisisId },
        select: { id: true },
      }),
      input.userId
        ? this.prisma.user.findUnique({ where: { id: input.userId }, select: { id: true } })
        : Promise.resolve(null),
    ]);

    if (!crisis) {
      throw new NotFoundException(`Crisis ${input.crisisId} not found.`);
    }

    if (input.userId && !user) {
      throw new NotFoundException(`User ${input.userId} not found.`);
    }

    return this.journalRepository.create({
      crisisId: input.crisisId,
      userId: input.userId,
      type: input.type,
      message: input.message,
      metadata: input.metadata ?? {},
      createdAt: new Date(),
    });
  }
}
