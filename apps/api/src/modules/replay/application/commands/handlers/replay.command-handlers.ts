import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ReplayStatus } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { ReplayPlayerService } from '../../../domain/services/replay-player.service';
import { IReplayRepository, REPLAY_REPOSITORY } from '../../ports/replay.repository';
import {
  CompleteReplayCommand,
  PauseReplayCommand,
  PlayReplayCommand,
  StartReplayCommand,
} from '../replay.commands';

@Injectable()
@CommandHandler(StartReplayCommand)
export class StartReplayHandler implements ICommandHandler<StartReplayCommand> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
    private readonly replayPlayer: ReplayPlayerService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(command: StartReplayCommand) {
    const [simulation, user] = await Promise.all([
      this.prisma.simulation.findUnique({
        where: { id: command.simulationId },
        select: { id: true },
      }),
      this.prisma.user.findUnique({ where: { id: command.userId }, select: { id: true } }),
    ]);

    if (!simulation) {
      throw new NotFoundException(`Simulation ${command.simulationId} not found.`);
    }
    if (!user) {
      throw new NotFoundException(`User ${command.userId} not found.`);
    }

    const [firstSnapshot, snapshots] = await Promise.all([
      this.replayRepository.findFirstSnapshot(command.simulationId),
      this.replayRepository.findSnapshots(command.simulationId),
    ]);

    if (!firstSnapshot) {
      throw new NotFoundException(
        `No snapshots were found for simulation ${command.simulationId}.`,
      );
    }

    const replay = await this.replayRepository.create({
      simulationId: command.simulationId,
      userId: command.userId,
      status: ReplayStatus.PENDING,
      currentTick: this.replayPlayer.getInitialTick(firstSnapshot),
      startedAt: null,
      completedAt: null,
    });

    return {
      ...replay,
      snapshotsCount: snapshots.length,
      currentSnapshot: firstSnapshot.state,
    };
  }
}

@Injectable()
@CommandHandler(PlayReplayCommand)
export class PlayReplayHandler implements ICommandHandler<PlayReplayCommand> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
    private readonly replayPlayer: ReplayPlayerService,
  ) {}

  async execute(command: PlayReplayCommand) {
    const replay = await this.replayRepository.findById(command.replayId);
    if (!replay) {
      throw new NotFoundException(`Replay ${command.replayId} not found.`);
    }

    if (replay.status === ReplayStatus.COMPLETED) {
      throw new BadRequestException(`Replay ${command.replayId} is already completed.`);
    }

    const step = this.replayPlayer.getStep(command.step);
    const nextSnapshot = await this.replayRepository.findNextSnapshot(
      replay.simulationId,
      replay.currentTick,
      step,
    );

    if (!nextSnapshot) {
      const completedReplay = await this.replayRepository.update(replay.id, {
        status: ReplayStatus.COMPLETED,
        completedAt: new Date(),
      });
      return {
        ...completedReplay,
        snapshotState: null,
      };
    }

    const updatedReplay = await this.replayRepository.update(replay.id, {
      status: ReplayStatus.PLAYING,
      currentTick: nextSnapshot.tickNumber,
      startedAt: replay.startedAt ?? new Date(),
      completedAt: null,
    });

    return {
      ...updatedReplay,
      snapshotState: nextSnapshot.state,
    };
  }
}

@Injectable()
@CommandHandler(PauseReplayCommand)
export class PauseReplayHandler implements ICommandHandler<PauseReplayCommand> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
  ) {}

  async execute(command: PauseReplayCommand) {
    const replay = await this.replayRepository.findById(command.replayId);
    if (!replay) {
      throw new NotFoundException(`Replay ${command.replayId} not found.`);
    }

    if (replay.status === ReplayStatus.COMPLETED) {
      throw new BadRequestException(`Cannot pause completed replay ${command.replayId}.`);
    }

    return this.replayRepository.update(command.replayId, {
      status: ReplayStatus.PAUSED,
    });
  }
}

@Injectable()
@CommandHandler(CompleteReplayCommand)
export class CompleteReplayHandler implements ICommandHandler<CompleteReplayCommand> {
  constructor(
    @Inject(REPLAY_REPOSITORY)
    private readonly replayRepository: IReplayRepository,
  ) {}

  async execute(command: CompleteReplayCommand) {
    const replay = await this.replayRepository.findById(command.replayId);
    if (!replay) {
      throw new NotFoundException(`Replay ${command.replayId} not found.`);
    }

    return this.replayRepository.update(command.replayId, {
      status: ReplayStatus.COMPLETED,
      completedAt: new Date(),
    });
  }
}

export const ReplayCommandHandlers = [
  StartReplayHandler,
  PlayReplayHandler,
  PauseReplayHandler,
  CompleteReplayHandler,
];
