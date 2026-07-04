import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CrisisStatus, CrisisSeverity } from '@prisma/client';
import {
  ActivateCrisisHandler,
  CreateCrisisHandler,
  PauseCrisisHandler,
  ResolveCrisisHandler,
  UpdateCrisisHandler,
} from './crisis.command-handlers';
import {
  ActivateCrisisCommand,
  CreateCrisisCommand,
  PauseCrisisCommand,
  ResolveCrisisCommand,
  UpdateCrisisCommand,
} from '../crisis.commands';
import { ICrisisRepository } from '../../ports/crisis.repository';

import { mockCrisis } from '@test/helpers/mock-factories';

describe('Crisis Command Handlers', () => {
  const crisisRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  } as unknown as ICrisisRepository;

  beforeEach(() => jest.clearAllMocks());

  describe('CreateCrisisHandler', () => {
    it('should create a crisis', async () => {
      (crisisRepository.create as jest.Mock).mockResolvedValue(mockCrisis());
      const handler = new CreateCrisisHandler(crisisRepository);

      const result = await handler.execute(
        new CreateCrisisCommand('Title', 'Desc', CrisisSeverity.HIGH, 'user-1'),
      );

      expect(crisisRepository.create).toHaveBeenCalledWith({
        title: 'Title',
        description: 'Desc',
        severity: CrisisSeverity.HIGH,
        commanderId: 'user-1',
      });
      expect(result.id).toBe('crisis-1');
    });
  });

  describe('UpdateCrisisHandler', () => {
    it('should throw NotFoundException when crisis missing', async () => {
      (crisisRepository.findById as jest.Mock).mockResolvedValue(null);
      const handler = new UpdateCrisisHandler(crisisRepository);

      await expect(
        handler.execute(new UpdateCrisisCommand('missing', { title: 'New' })),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('ActivateCrisisHandler', () => {
    it('should activate a draft crisis', async () => {
      (crisisRepository.findById as jest.Mock).mockResolvedValue(mockCrisis({ status: CrisisStatus.DRAFT }));
      (crisisRepository.update as jest.Mock).mockResolvedValue(mockCrisis({ status: CrisisStatus.ACTIVE }));
      const handler = new ActivateCrisisHandler(crisisRepository);

      await handler.execute(new ActivateCrisisCommand('crisis-1'));

      expect(crisisRepository.update).toHaveBeenCalledWith(
        'crisis-1',
        expect.objectContaining({ status: CrisisStatus.ACTIVE }),
      );
    });

    it('should reject activation of active crisis', async () => {
      (crisisRepository.findById as jest.Mock).mockResolvedValue(mockCrisis({ status: CrisisStatus.ACTIVE }));
      const handler = new ActivateCrisisHandler(crisisRepository);

      await expect(handler.execute(new ActivateCrisisCommand('crisis-1'))).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('PauseCrisisHandler', () => {
    it('should pause an active crisis', async () => {
      (crisisRepository.findById as jest.Mock).mockResolvedValue(mockCrisis({ status: CrisisStatus.ACTIVE }));
      const handler = new PauseCrisisHandler(crisisRepository);

      await handler.execute(new PauseCrisisCommand('crisis-1'));

      expect(crisisRepository.update).toHaveBeenCalledWith('crisis-1', {
        status: CrisisStatus.PAUSED,
      });
    });
  });

  describe('ResolveCrisisHandler', () => {
    it('should resolve an active crisis', async () => {
      (crisisRepository.findById as jest.Mock).mockResolvedValue(mockCrisis({ status: CrisisStatus.ACTIVE }));
      const handler = new ResolveCrisisHandler(crisisRepository);

      await handler.execute(new ResolveCrisisCommand('crisis-1'));

      expect(crisisRepository.update).toHaveBeenCalledWith(
        'crisis-1',
        expect.objectContaining({ status: CrisisStatus.RESOLVED }),
      );
    });
  });
});
