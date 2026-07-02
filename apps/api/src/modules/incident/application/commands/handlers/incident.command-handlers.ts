import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IncidentStatus } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import {
  AcknowledgeIncidentCommand,
  CreateIncidentCommand,
  ResolveIncidentCommand,
  UpdateIncidentCommand,
  UpdateIncidentStatusCommand,
} from '../incident.commands';
import { IIncidentRepository, INCIDENT_REPOSITORY } from '../../ports/incident.repository';

@Injectable()
@CommandHandler(CreateIncidentCommand)
export class CreateIncidentHandler implements ICommandHandler<CreateIncidentCommand> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(command: CreateIncidentCommand) {
    const crisis = await this.prisma.crisis.findUnique({
      where: { id: command.crisisId },
      select: { id: true },
    });

    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.crisisId} not found.`);
    }

    return this.incidentRepository.create({
      crisisId: command.crisisId,
      title: command.title,
      description: command.description,
      type: command.type,
      severity: command.severity,
      latitude: command.latitude,
      longitude: command.longitude,
      impactScore: command.impactScore,
    });
  }
}

@Injectable()
@CommandHandler(UpdateIncidentCommand)
export class UpdateIncidentHandler implements ICommandHandler<UpdateIncidentCommand> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(command: UpdateIncidentCommand) {
    const incident = await this.incidentRepository.findById(command.id);
    if (!incident) {
      throw new NotFoundException(`Incident ${command.id} not found.`);
    }

    return this.incidentRepository.update(command.id, command.payload);
  }
}

@Injectable()
@CommandHandler(AcknowledgeIncidentCommand)
export class AcknowledgeIncidentHandler implements ICommandHandler<AcknowledgeIncidentCommand> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(command: AcknowledgeIncidentCommand) {
    const incident = await this.incidentRepository.findById(command.id);
    if (!incident) {
      throw new NotFoundException(`Incident ${command.id} not found.`);
    }

    if (incident.status !== IncidentStatus.REPORTED) {
      throw new BadRequestException('Only reported incidents can be acknowledged.');
    }

    return this.incidentRepository.update(command.id, {
      status: IncidentStatus.ACKNOWLEDGED,
    });
  }
}

@Injectable()
@CommandHandler(UpdateIncidentStatusCommand)
export class UpdateIncidentStatusHandler implements ICommandHandler<UpdateIncidentStatusCommand> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(command: UpdateIncidentStatusCommand) {
    const incident = await this.incidentRepository.findById(command.id);
    if (!incident) {
      throw new NotFoundException(`Incident ${command.id} not found.`);
    }

    return this.incidentRepository.update(command.id, { status: command.status });
  }
}

@Injectable()
@CommandHandler(ResolveIncidentCommand)
export class ResolveIncidentHandler implements ICommandHandler<ResolveIncidentCommand> {
  constructor(
    @Inject(INCIDENT_REPOSITORY)
    private readonly incidentRepository: IIncidentRepository,
  ) {}

  async execute(command: ResolveIncidentCommand) {
    const incident = await this.incidentRepository.findById(command.id);
    if (!incident) {
      throw new NotFoundException(`Incident ${command.id} not found.`);
    }

    if (
      ([IncidentStatus.RESOLVED, IncidentStatus.CLOSED] as IncidentStatus[]).includes(
        incident.status,
      )
    ) {
      throw new BadRequestException('Incident is already resolved or closed.');
    }

    return this.incidentRepository.update(command.id, {
      status: IncidentStatus.RESOLVED,
    });
  }
}

export const IncidentCommandHandlers = [
  CreateIncidentHandler,
  UpdateIncidentHandler,
  AcknowledgeIncidentHandler,
  UpdateIncidentStatusHandler,
  ResolveIncidentHandler,
];
