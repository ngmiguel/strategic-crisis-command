import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ObjectiveStatus } from '@prisma/client';
import {
  CompleteObjectiveCommand,
  CreateObjectiveCommand,
  FailObjectiveCommand,
  UpdateObjectiveProgressCommand,
} from '../commands/objective.commands';
import { ObjectiveRepository } from '../../infrastructure/objective.repository';

@CommandHandler(CreateObjectiveCommand)
export class CreateObjectiveHandler implements ICommandHandler<CreateObjectiveCommand> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(command: CreateObjectiveCommand) {
    const crisisExists = await this.objectiveRepository.crisisExists(command.crisisId);
    if (!crisisExists) {
      throw new NotFoundException(`Crisis ${command.crisisId} not found`);
    }

    const targetValue = command.targetValue ?? 100;
    const currentValue = command.currentValue ?? 0;
    if (currentValue > targetValue) {
      throw new BadRequestException('currentValue cannot exceed targetValue');
    }

    return this.objectiveRepository.create({
      crisis: { connect: { id: command.crisisId } },
      title: command.title,
      description: command.description,
      status: command.status ?? ObjectiveStatus.PENDING,
      priority: command.priority ?? 1,
      targetValue,
      currentValue,
      ...(command.deadline ? { deadline: new Date(command.deadline) } : {}),
    });
  }
}

@CommandHandler(UpdateObjectiveProgressCommand)
export class UpdateObjectiveProgressHandler implements ICommandHandler<UpdateObjectiveProgressCommand> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(command: UpdateObjectiveProgressCommand) {
    const objective = await this.objectiveRepository.findById(command.objectiveId);
    if (!objective) {
      throw new NotFoundException(`Objective ${command.objectiveId} not found`);
    }

    if (command.currentValue > objective.targetValue) {
      throw new BadRequestException('currentValue cannot exceed targetValue');
    }

    const nextStatus =
      command.currentValue >= objective.targetValue
        ? ObjectiveStatus.ACHIEVED
        : ObjectiveStatus.IN_PROGRESS;

    return this.objectiveRepository.update(command.objectiveId, {
      currentValue: command.currentValue,
      status: nextStatus,
    });
  }
}

@CommandHandler(CompleteObjectiveCommand)
export class CompleteObjectiveHandler implements ICommandHandler<CompleteObjectiveCommand> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(command: CompleteObjectiveCommand) {
    const objective = await this.objectiveRepository.findById(command.objectiveId);
    if (!objective) {
      throw new NotFoundException(`Objective ${command.objectiveId} not found`);
    }

    const currentValue = command.currentValue ?? objective.targetValue;
    if (currentValue > objective.targetValue) {
      throw new BadRequestException('currentValue cannot exceed targetValue');
    }

    return this.objectiveRepository.update(command.objectiveId, {
      currentValue,
      status: ObjectiveStatus.ACHIEVED,
    });
  }
}

@CommandHandler(FailObjectiveCommand)
export class FailObjectiveHandler implements ICommandHandler<FailObjectiveCommand> {
  constructor(private readonly objectiveRepository: ObjectiveRepository) {}

  async execute(command: FailObjectiveCommand) {
    const objective = await this.objectiveRepository.findById(command.objectiveId);
    if (!objective) {
      throw new NotFoundException(`Objective ${command.objectiveId} not found`);
    }

    return this.objectiveRepository.update(command.objectiveId, {
      status: ObjectiveStatus.FAILED,
    });
  }
}

export const ObjectiveCommandHandlers = [
  CreateObjectiveHandler,
  UpdateObjectiveProgressHandler,
  CompleteObjectiveHandler,
  FailObjectiveHandler,
];
