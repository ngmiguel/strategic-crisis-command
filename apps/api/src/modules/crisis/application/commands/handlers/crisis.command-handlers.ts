import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CrisisStatus } from '@prisma/client';
import {
  ActivateCrisisCommand,
  CreateCrisisCommand,
  DeleteCrisisCommand,
  PauseCrisisCommand,
  ResolveCrisisCommand,
  UpdateCrisisCommand,
} from '../crisis.commands';
import { CRISIS_REPOSITORY, ICrisisRepository } from '../../ports/crisis.repository';

@Injectable()
@CommandHandler(CreateCrisisCommand)
export class CreateCrisisHandler implements ICommandHandler<CreateCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  execute(command: CreateCrisisCommand) {
    return this.crisisRepository.create({
      title: command.title,
      description: command.description,
      severity: command.severity,
      commanderId: command.commanderId,
    });
  }
}

@Injectable()
@CommandHandler(UpdateCrisisCommand)
export class UpdateCrisisHandler implements ICommandHandler<UpdateCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(command: UpdateCrisisCommand) {
    const crisis = await this.crisisRepository.findById(command.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.id} not found.`);
    }

    return this.crisisRepository.update(command.id, command.payload);
  }
}

@Injectable()
@CommandHandler(DeleteCrisisCommand)
export class DeleteCrisisHandler implements ICommandHandler<DeleteCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(command: DeleteCrisisCommand) {
    const crisis = await this.crisisRepository.findById(command.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.id} not found.`);
    }

    if (crisis.status !== CrisisStatus.DRAFT) {
      throw new BadRequestException('Only draft crises can be deleted.');
    }

    await this.crisisRepository.delete(command.id);
    return { id: command.id, deleted: true };
  }
}

@Injectable()
@CommandHandler(ActivateCrisisCommand)
export class ActivateCrisisHandler implements ICommandHandler<ActivateCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(command: ActivateCrisisCommand) {
    const crisis = await this.crisisRepository.findById(command.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.id} not found.`);
    }

    if (!([CrisisStatus.DRAFT, CrisisStatus.PAUSED] as CrisisStatus[]).includes(crisis.status)) {
      throw new BadRequestException('Only draft or paused crises can be activated.');
    }

    return this.crisisRepository.update(command.id, {
      status: CrisisStatus.ACTIVE,
      startedAt: crisis.startedAt ?? new Date(),
    });
  }
}

@Injectable()
@CommandHandler(PauseCrisisCommand)
export class PauseCrisisHandler implements ICommandHandler<PauseCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(command: PauseCrisisCommand) {
    const crisis = await this.crisisRepository.findById(command.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.id} not found.`);
    }

    if (crisis.status !== CrisisStatus.ACTIVE) {
      throw new BadRequestException('Only active crises can be paused.');
    }

    return this.crisisRepository.update(command.id, { status: CrisisStatus.PAUSED });
  }
}

@Injectable()
@CommandHandler(ResolveCrisisCommand)
export class ResolveCrisisHandler implements ICommandHandler<ResolveCrisisCommand> {
  constructor(
    @Inject(CRISIS_REPOSITORY)
    private readonly crisisRepository: ICrisisRepository,
  ) {}

  async execute(command: ResolveCrisisCommand) {
    const crisis = await this.crisisRepository.findById(command.id);
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.id} not found.`);
    }

    if (!([CrisisStatus.ACTIVE, CrisisStatus.PAUSED] as CrisisStatus[]).includes(crisis.status)) {
      throw new BadRequestException('Only active or paused crises can be resolved.');
    }

    return this.crisisRepository.update(command.id, {
      status: CrisisStatus.RESOLVED,
      resolvedAt: new Date(),
    });
  }
}

export const CrisisCommandHandlers = [
  CreateCrisisHandler,
  UpdateCrisisHandler,
  DeleteCrisisHandler,
  ActivateCrisisHandler,
  PauseCrisisHandler,
  ResolveCrisisHandler,
];
