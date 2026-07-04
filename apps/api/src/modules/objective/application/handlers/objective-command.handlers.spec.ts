import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ObjectiveStatus } from '@prisma/client';
import {
  CompleteObjectiveHandler,
  CreateObjectiveHandler,
  UpdateObjectiveProgressHandler,
} from './objective-command.handlers';
import {
  CompleteObjectiveCommand,
  CreateObjectiveCommand,
  UpdateObjectiveProgressCommand,
} from '../commands/objective.commands';
import { ObjectiveRepository } from '../../infrastructure/objective.repository';

describe('Objective Command Handlers', () => {
  const objectiveRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
    crisisExists: jest.fn(),
  } as unknown as ObjectiveRepository;

  beforeEach(() => jest.clearAllMocks());

  describe('CreateObjectiveHandler', () => {
    it('should create objective when crisis exists', async () => {
      (objectiveRepository.crisisExists as jest.Mock).mockResolvedValue(true);
      (objectiveRepository.create as jest.Mock).mockResolvedValue({ id: 'obj-1' });
      const handler = new CreateObjectiveHandler(objectiveRepository);

      const result = await handler.execute(
        new CreateObjectiveCommand('crisis-1', 'Secure perimeter', 'Desc', undefined, 1, 100, 0),
      );

      expect(result.id).toBe('obj-1');
    });

    it('should throw when crisis not found', async () => {
      (objectiveRepository.crisisExists as jest.Mock).mockResolvedValue(false);
      const handler = new CreateObjectiveHandler(objectiveRepository);

      await expect(
        handler.execute(
          new CreateObjectiveCommand('missing', 'Title', 'Desc', undefined, 1, 100, 0),
        ),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject currentValue above targetValue', async () => {
      (objectiveRepository.crisisExists as jest.Mock).mockResolvedValue(true);
      const handler = new CreateObjectiveHandler(objectiveRepository);

      await expect(
        handler.execute(
          new CreateObjectiveCommand('crisis-1', 'Title', 'Desc', undefined, 1, 50, 80),
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('UpdateObjectiveProgressHandler', () => {
    it('should mark objective as achieved at target', async () => {
      (objectiveRepository.findById as jest.Mock).mockResolvedValue({
        id: 'obj-1',
        targetValue: 100,
        currentValue: 50,
      });
      const handler = new UpdateObjectiveProgressHandler(objectiveRepository);

      await handler.execute(new UpdateObjectiveProgressCommand('obj-1', 100));

      expect(objectiveRepository.update).toHaveBeenCalledWith(
        'obj-1',
        expect.objectContaining({ status: ObjectiveStatus.ACHIEVED }),
      );
    });
  });

  describe('CompleteObjectiveHandler', () => {
    it('should throw when objective not found', async () => {
      (objectiveRepository.findById as jest.Mock).mockResolvedValue(null);
      const handler = new CompleteObjectiveHandler(objectiveRepository);

      await expect(handler.execute(new CompleteObjectiveCommand('missing'))).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
