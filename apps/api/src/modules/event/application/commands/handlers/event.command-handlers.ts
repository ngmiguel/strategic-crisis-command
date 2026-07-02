import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { CreateEventCommand } from '../event.commands';
import { EVENT_REPOSITORY, IEventRepository } from '../../ports/event.repository';

@Injectable()
@CommandHandler(CreateEventCommand)
export class CreateEventHandler implements ICommandHandler<CreateEventCommand> {
  constructor(
    @Inject(EVENT_REPOSITORY)
    private readonly eventRepository: IEventRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(command: CreateEventCommand) {
    const crisis = await this.prisma.crisis.findUnique({
      where: { id: command.crisisId },
      select: { id: true },
    });
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.crisisId} not found.`);
    }

    if (command.incidentId) {
      const incident = await this.prisma.incident.findUnique({
        where: { id: command.incidentId },
        select: { id: true, crisisId: true },
      });
      if (!incident) {
        throw new NotFoundException(`Incident ${command.incidentId} not found.`);
      }
      if (incident.crisisId !== command.crisisId) {
        throw new BadRequestException('Incident does not belong to the provided crisis.');
      }
    }

    return this.eventRepository.create({
      crisisId: command.crisisId,
      incidentId: command.incidentId,
      type: command.type,
      title: command.title,
      description: command.description,
      payload: command.payload,
      probability: command.probability,
      occurredAt: command.occurredAt,
    });
  }
}

export const EventCommandHandlers = [CreateEventHandler];
