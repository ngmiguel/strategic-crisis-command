import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EventType } from '@prisma/client';
import { CreateEventHandler } from './event.command-handlers';
import { CreateEventCommand } from '../event.commands';
import { IEventRepository } from '../../ports/event.repository';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

describe('CreateEventHandler', () => {
  const eventRepository = { create: jest.fn() } as unknown as IEventRepository;
  const prisma = {
    crisis: { findUnique: jest.fn() },
    incident: { findUnique: jest.fn() },
  } as unknown as PrismaService;

  const handler = new CreateEventHandler(eventRepository, prisma);

  beforeEach(() => jest.clearAllMocks());

  it('should create an event for valid crisis', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue({ id: 'crisis-1' });
    (eventRepository.create as jest.Mock).mockResolvedValue({ id: 'event-1' });

    const result = await handler.execute(
      new CreateEventCommand(
        'crisis-1',
        undefined,
        EventType.SYSTEM_ALERT,
        'Alert',
        'System alert triggered',
        {},
        undefined,
        undefined,
      ),
    );

    expect(eventRepository.create).toHaveBeenCalled();
    expect(result.id).toBe('event-1');
  });

  it('should throw when crisis not found', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(
      handler.execute(
        new CreateEventCommand('missing', undefined, EventType.SYSTEM_ALERT, 'A', 'B', {}, undefined, undefined),
      ),
    ).rejects.toThrow(NotFoundException);
  });

  it('should reject incident from different crisis', async () => {
    (prisma.crisis.findUnique as jest.Mock).mockResolvedValue({ id: 'crisis-1' });
    (prisma.incident.findUnique as jest.Mock).mockResolvedValue({
      id: 'inc-1',
      crisisId: 'crisis-2',
    });

    await expect(
      handler.execute(
        new CreateEventCommand('crisis-1', 'inc-1', EventType.SYSTEM_ALERT, 'A', 'B', {}, undefined, undefined),
      ),
    ).rejects.toThrow(BadRequestException);
  });
});
