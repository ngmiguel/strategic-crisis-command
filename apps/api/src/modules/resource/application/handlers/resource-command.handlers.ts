import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ResourceStatus, ResourceType } from '@prisma/client';
import {
  AllocateResourceCommand,
  CreateResourceCommand,
  DeallocateResourceCommand,
  UpdateResourceCommand,
} from '../commands/resource.commands';
import { ResourceRepository } from '../../infrastructure/resource.repository';

@CommandHandler(CreateResourceCommand)
export class CreateResourceHandler implements ICommandHandler<CreateResourceCommand> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(command: CreateResourceCommand) {
    const quantity = command.quantity ?? 1;
    const maxQuantity = command.maxQuantity ?? 100;

    if (quantity > maxQuantity) {
      throw new BadRequestException('quantity cannot exceed maxQuantity');
    }

    return this.resourceRepository.create({
      name: command.name,
      type: command.type ?? ResourceType.SUPPLY,
      status: command.status ?? ResourceStatus.AVAILABLE,
      quantity,
      maxQuantity,
      unitCost: command.unitCost ?? 0,
    });
  }
}

@CommandHandler(UpdateResourceCommand)
export class UpdateResourceHandler implements ICommandHandler<UpdateResourceCommand> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(command: UpdateResourceCommand) {
    const existing = await this.resourceRepository.findById(command.id);

    if (!existing) {
      throw new NotFoundException(`Resource ${command.id} not found`);
    }

    const nextQuantity = command.payload.quantity ?? existing.quantity;
    const nextMaxQuantity = command.payload.maxQuantity ?? existing.maxQuantity;

    if (nextQuantity > nextMaxQuantity) {
      throw new BadRequestException('quantity cannot exceed maxQuantity');
    }

    return this.resourceRepository.update(command.id, command.payload);
  }
}

@CommandHandler(AllocateResourceCommand)
export class AllocateResourceHandler implements ICommandHandler<AllocateResourceCommand> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(command: AllocateResourceCommand) {
    const resource = await this.resourceRepository.findById(command.resourceId);

    if (!resource) {
      throw new NotFoundException(`Resource ${command.resourceId} not found`);
    }

    const crisisExists = await this.resourceRepository.crisisExists(command.crisisId);
    if (!crisisExists) {
      throw new NotFoundException(`Crisis ${command.crisisId} not found`);
    }

    if (command.teamId) {
      const teamExists = await this.resourceRepository.teamExists(command.teamId);
      if (!teamExists) {
        throw new NotFoundException(`Team ${command.teamId} not found`);
      }
    }

    const allocated = await this.resourceRepository.sumAllocatedQuantity(resource.id);
    const available = resource.quantity - allocated;

    if (command.quantity > available) {
      throw new BadRequestException(
        `Insufficient available quantity. Requested ${command.quantity}, available ${available}`,
      );
    }

    const allocation = await this.resourceRepository.createAllocation({
      quantity: command.quantity,
      resourceId: resource.id,
      crisisId: command.crisisId,
      ...(command.teamId ? { teamId: command.teamId } : {}),
    });

    const remaining = available - command.quantity;
    if (resource.status !== ResourceStatus.MAINTENANCE) {
      await this.resourceRepository.update(resource.id, {
        status: remaining > 0 ? ResourceStatus.ALLOCATED : ResourceStatus.DEPLETED,
      });
    }

    return allocation;
  }
}

@CommandHandler(DeallocateResourceCommand)
export class DeallocateResourceHandler implements ICommandHandler<DeallocateResourceCommand> {
  constructor(private readonly resourceRepository: ResourceRepository) {}

  async execute(command: DeallocateResourceCommand) {
    const allocation = await this.resourceRepository.findAllocationById(command.allocationId);

    if (!allocation) {
      throw new NotFoundException(`Allocation ${command.allocationId} not found`);
    }

    if (command.expectedQuantity && command.expectedQuantity !== allocation.quantity) {
      throw new BadRequestException('Provided quantity does not match allocation quantity');
    }

    const deleted = await this.resourceRepository.deleteAllocation(command.allocationId);
    const resource = await this.resourceRepository.findById(deleted.resourceId);

    if (!resource) {
      return deleted;
    }

    const totalAllocated = await this.resourceRepository.sumAllocatedQuantity(resource.id);
    if (resource.status !== ResourceStatus.MAINTENANCE) {
      await this.resourceRepository.update(resource.id, {
        status: totalAllocated > 0 ? ResourceStatus.ALLOCATED : ResourceStatus.AVAILABLE,
      });
    }

    return deleted;
  }
}

export const ResourceCommandHandlers = [
  CreateResourceHandler,
  UpdateResourceHandler,
  AllocateResourceHandler,
  DeallocateResourceHandler,
];
