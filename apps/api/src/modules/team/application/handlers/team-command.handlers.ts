import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { TeamStatus } from '@prisma/client';
import {
  CreateTeamCommand,
  DeployTeamCommand,
  RecallTeamCommand,
  UpdateTeamCommand,
  UpdateTeamStatusCommand,
} from '../commands/team.commands';
import { TeamRepository } from '../../infrastructure/team.repository';

@CommandHandler(CreateTeamCommand)
export class CreateTeamHandler implements ICommandHandler<CreateTeamCommand> {
  constructor(private readonly teamRepository: TeamRepository) {}

  execute(command: CreateTeamCommand) {
    return this.teamRepository.create({
      name: command.name,
      specialty: command.specialty,
      status: command.status ?? TeamStatus.STANDBY,
      capacity: command.capacity ?? 5,
      efficiency: command.efficiency ?? 1,
    });
  }
}

@CommandHandler(DeployTeamCommand)
export class DeployTeamHandler implements ICommandHandler<DeployTeamCommand> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(command: DeployTeamCommand) {
    const team = await this.teamRepository.findById(command.teamId);
    if (!team) {
      throw new NotFoundException(`Team ${command.teamId} not found`);
    }

    if (team.status === TeamStatus.UNAVAILABLE) {
      throw new BadRequestException('Unavailable team cannot be deployed');
    }

    return this.teamRepository.update(command.teamId, {
      latitude: command.latitude,
      longitude: command.longitude,
      status: TeamStatus.DEPLOYED,
    });
  }
}

@CommandHandler(RecallTeamCommand)
export class RecallTeamHandler implements ICommandHandler<RecallTeamCommand> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(command: RecallTeamCommand) {
    const team = await this.teamRepository.findById(command.teamId);
    if (!team) {
      throw new NotFoundException(`Team ${command.teamId} not found`);
    }

    if (team.status === TeamStatus.STANDBY) {
      return team;
    }

    return this.teamRepository.update(command.teamId, {
      status: TeamStatus.RETURNING,
    });
  }
}

@CommandHandler(UpdateTeamStatusCommand)
export class UpdateTeamStatusHandler implements ICommandHandler<UpdateTeamStatusCommand> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(command: UpdateTeamStatusCommand) {
    const team = await this.teamRepository.findById(command.teamId);
    if (!team) {
      throw new NotFoundException(`Team ${command.teamId} not found`);
    }

    return this.teamRepository.update(command.teamId, {
      status: command.status,
    });
  }
}

@CommandHandler(UpdateTeamCommand)
export class UpdateTeamHandler implements ICommandHandler<UpdateTeamCommand> {
  constructor(private readonly teamRepository: TeamRepository) {}

  async execute(command: UpdateTeamCommand) {
    const team = await this.teamRepository.findById(command.teamId);
    if (!team) {
      throw new NotFoundException(`Team ${command.teamId} not found`);
    }

    return this.teamRepository.update(command.teamId, command.payload);
  }
}

export const TeamCommandHandlers = [
  CreateTeamHandler,
  DeployTeamHandler,
  RecallTeamHandler,
  UpdateTeamStatusHandler,
  UpdateTeamHandler,
];
