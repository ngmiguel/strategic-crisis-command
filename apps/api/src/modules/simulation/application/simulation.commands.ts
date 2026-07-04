import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SimulationStatus } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { SIMULATION_TICK_JOB, SIMULATION_TICKS_QUEUE } from '../simulation.constants';

interface SimulationTickJobPayload {
  simulationId: string;
}

const repeatJobId = (simulationId: string) => `simulation:${simulationId}`;
const getNumberConfig = (configService: ConfigService, key: string, fallback: number) => {
  const value = configService.get<string | number>(key);
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

export interface StartSimulationInput {
  crisisId: string;
  userId: string;
  eventProbability?: number;
}

export class StartSimulationCommand {
  constructor(public readonly input: StartSimulationInput) {}
}

export class PauseSimulationCommand {
  constructor(public readonly simulationId: string) {}
}

export class ResumeSimulationCommand {
  constructor(public readonly simulationId: string) {}
}

export class StopSimulationCommand {
  constructor(public readonly simulationId: string) {}
}

@Injectable()
@CommandHandler(StartSimulationCommand)
export class StartSimulationHandler implements ICommandHandler<StartSimulationCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @InjectQueue(SIMULATION_TICKS_QUEUE)
    private readonly simulationTicksQueue: Queue<SimulationTickJobPayload>,
  ) {}

  async execute(command: StartSimulationCommand) {
    const { crisisId, userId } = command.input;
    const defaultProbability = getNumberConfig(
      this.configService,
      'SIMULATION_EVENT_PROBABILITY',
      0.15,
    );
    const eventProbability = command.input.eventProbability ?? defaultProbability;

    const [crisis, user] = await Promise.all([
      this.prisma.crisis.findUnique({ where: { id: crisisId }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { id: true } }),
    ]);

    if (!crisis) {
      throw new NotFoundException(`Crisis ${crisisId} was not found`);
    }
    if (!user) {
      throw new NotFoundException(`User ${userId} was not found`);
    }

    const simulation = await this.prisma.simulation.create({
      data: {
        crisisId,
        userId,
        status: SimulationStatus.RUNNING,
        tickCount: 0,
        eventProbability,
        startedAt: new Date(),
        completedAt: null,
      },
    });

    await this.scheduleTicks(simulation.id);
    return simulation;
  }

  private async scheduleTicks(simulationId: string) {
    const every = getNumberConfig(this.configService, 'SIMULATION_TICK_INTERVAL_MS', 5000);
    await this.simulationTicksQueue.add(
      SIMULATION_TICK_JOB,
      { simulationId },
      {
        jobId: repeatJobId(simulationId),
        repeat: { every },
        removeOnComplete: 50,
        removeOnFail: 50,
      },
    );
  }
}

@Injectable()
@CommandHandler(PauseSimulationCommand)
export class PauseSimulationHandler implements ICommandHandler<PauseSimulationCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @InjectQueue(SIMULATION_TICKS_QUEUE)
    private readonly simulationTicksQueue: Queue<SimulationTickJobPayload>,
  ) {}

  async execute(command: PauseSimulationCommand) {
    const simulation = await this.prisma.simulation.findUnique({
      where: { id: command.simulationId },
      select: { id: true, status: true },
    });

    if (!simulation) {
      throw new NotFoundException(`Simulation ${command.simulationId} was not found`);
    }

    if (simulation.status === SimulationStatus.RUNNING) {
      await this.prisma.simulation.update({
        where: { id: command.simulationId },
        data: { status: SimulationStatus.PAUSED },
      });
    }

    await this.cancelTickSchedule(command.simulationId);

    return this.prisma.simulation.findUnique({ where: { id: command.simulationId } });
  }

  private async cancelTickSchedule(simulationId: string) {
    const every = getNumberConfig(this.configService, 'SIMULATION_TICK_INTERVAL_MS', 5000);
    await this.simulationTicksQueue.removeRepeatable(
      SIMULATION_TICK_JOB,
      { every },
      repeatJobId(simulationId),
    );
  }
}

@Injectable()
@CommandHandler(ResumeSimulationCommand)
export class ResumeSimulationHandler implements ICommandHandler<ResumeSimulationCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @InjectQueue(SIMULATION_TICKS_QUEUE)
    private readonly simulationTicksQueue: Queue<SimulationTickJobPayload>,
  ) {}

  async execute(command: ResumeSimulationCommand) {
    const simulation = await this.prisma.simulation.findUnique({
      where: { id: command.simulationId },
      select: { id: true, status: true, startedAt: true },
    });

    if (!simulation) {
      throw new NotFoundException(`Simulation ${command.simulationId} was not found`);
    }

    const updatedSimulation = await this.prisma.simulation.update({
      where: { id: command.simulationId },
      data: {
        status: SimulationStatus.RUNNING,
        startedAt: simulation.startedAt ?? new Date(),
        completedAt: null,
      },
    });

    const every = getNumberConfig(this.configService, 'SIMULATION_TICK_INTERVAL_MS', 5000);
    await this.simulationTicksQueue.add(
      SIMULATION_TICK_JOB,
      { simulationId: command.simulationId },
      {
        jobId: repeatJobId(command.simulationId),
        repeat: { every },
        removeOnComplete: 50,
        removeOnFail: 50,
      },
    );

    return updatedSimulation;
  }
}

@Injectable()
@CommandHandler(StopSimulationCommand)
export class StopSimulationHandler implements ICommandHandler<StopSimulationCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    @InjectQueue(SIMULATION_TICKS_QUEUE)
    private readonly simulationTicksQueue: Queue<SimulationTickJobPayload>,
  ) {}

  async execute(command: StopSimulationCommand) {
    const simulation = await this.prisma.simulation.findUnique({
      where: { id: command.simulationId },
      select: { id: true },
    });

    if (!simulation) {
      throw new NotFoundException(`Simulation ${command.simulationId} was not found`);
    }

    await this.cancelTickSchedule(command.simulationId);

    return this.prisma.simulation.update({
      where: { id: command.simulationId },
      data: {
        status: SimulationStatus.COMPLETED,
        completedAt: new Date(),
      },
    });
  }

  private async cancelTickSchedule(simulationId: string) {
    const every = getNumberConfig(this.configService, 'SIMULATION_TICK_INTERVAL_MS', 5000);
    await this.simulationTicksQueue.removeRepeatable(
      SIMULATION_TICK_JOB,
      { every },
      repeatJobId(simulationId),
    );
  }
}
