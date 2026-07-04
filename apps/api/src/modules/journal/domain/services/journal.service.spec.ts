import { NotFoundException } from '@nestjs/common';
import { JournalEntryType } from '@prisma/client';
import { JournalService } from './journal.service';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { IJournalRepository } from '../../application/ports/journal.repository';
import { mockJournalEntry } from '@test/helpers/mock-factories';

describe('JournalService', () => {
  const journalRepository = {
    create: jest.fn(),
  } as unknown as IJournalRepository;
  const prisma = {
    crisis: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
  } as unknown as PrismaService;

  const service = new JournalService(journalRepository, prisma);

  beforeEach(() => jest.clearAllMocks());

  it('should append journal entry when crisis exists', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue({ id: 'crisis-1' });
    (journalRepository.create as jest.Mock).mockResolvedValue(mockJournalEntry());

    const result = await service.appendEntry({
      crisisId: 'crisis-1',
      type: JournalEntryType.ACTION,
      message: 'Deployed team Alpha',
    });

    expect(result.id).toBe('journal-1');
    expect(journalRepository.create).toHaveBeenCalled();
  });

  it('should throw when crisis not found', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(
      service.appendEntry({
        crisisId: 'missing',
        type: JournalEntryType.ALERT,
        message: 'Alert',
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw when userId provided but user not found', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue({ id: 'crisis-1' });
    (prisma.user.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(
      service.appendEntry({
        crisisId: 'crisis-1',
        userId: 'missing-user',
        type: JournalEntryType.DECISION,
        message: 'Decision made',
      }),
    ).rejects.toThrow(NotFoundException);
  });
});
