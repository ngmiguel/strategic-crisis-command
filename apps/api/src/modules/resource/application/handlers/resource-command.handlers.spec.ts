import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ResourceType } from '@prisma/client';
import {
  AllocateResourceHandler,
  CreateResourceHandler,
} from './resource-command.handlers';
import { AllocateResourceCommand, CreateResourceCommand } from '../commands/resource.commands';
import { ResourceRepository } from '../../infrastructure/resource.repository';
import { mockResource } from '@test/helpers/mock-factories';

describe('Resource Command Handlers', () => {
  const resourceRepository = {
    create: jest.fn(),
    findById: jest.fn(),
    sumAllocatedQuantity: jest.fn(),
    createAllocation: jest.fn(),
    update: jest.fn(),
    crisisExists: jest.fn(),
    teamExists: jest.fn(),
  } as unknown as ResourceRepository;

  beforeEach(() => jest.clearAllMocks());

  describe('CreateResourceHandler', () => {
    it('should create a resource', async () => {
      (resourceRepository.create as jest.Mock).mockResolvedValue(mockResource());
      const handler = new CreateResourceHandler(resourceRepository);

      await handler.execute(
        new CreateResourceCommand('Medical Unit', ResourceType.MEDICAL, undefined, 10, 20, 5000),
      );

      expect(resourceRepository.create).toHaveBeenCalled();
    });

    it('should reject quantity greater than maxQuantity', async () => {
      const handler = new CreateResourceHandler(resourceRepository);

      await expect(
        handler.execute(
          new CreateResourceCommand('Unit', ResourceType.MEDICAL, undefined, 50, 20, 0),
        ),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('AllocateResourceHandler', () => {
    it('should throw when resource not found', async () => {
      (resourceRepository.findById as jest.Mock).mockResolvedValue(null);
      const handler = new AllocateResourceHandler(resourceRepository);

      await expect(
        handler.execute(new AllocateResourceCommand('missing', 'crisis-1', undefined, 5)),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
