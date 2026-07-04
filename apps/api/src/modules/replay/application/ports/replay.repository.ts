import { Replay, ReplayStatus, SimulationSnapshot } from '@prisma/client';

export interface ReplayListFilters {
  simulationId?: string;
  userId?: string;
  status?: ReplayStatus;
}

export interface IReplayRepository {
  create(data: {
    simulationId: string;
    userId: string;
    status?: ReplayStatus;
    currentTick?: number;
    startedAt?: Date | null;
    completedAt?: Date | null;
  }): Promise<Replay>;
  findById(id: string): Promise<Replay | null>;
  update(
    id: string,
    data: Partial<{
      status: ReplayStatus;
      currentTick: number;
      startedAt: Date | null;
      completedAt: Date | null;
    }>,
  ): Promise<Replay>;
  findMany(
    filters: ReplayListFilters,
    pagination: { skip: number; take: number },
  ): Promise<{ data: Replay[]; total: number }>;
  findSnapshots(simulationId: string): Promise<SimulationSnapshot[]>;
  findFirstSnapshot(simulationId: string): Promise<SimulationSnapshot | null>;
  findSnapshotAtTick(simulationId: string, tickNumber: number): Promise<SimulationSnapshot | null>;
  findNextSnapshot(
    simulationId: string,
    currentTick: number,
    step: number,
  ): Promise<SimulationSnapshot | null>;
}

export const REPLAY_REPOSITORY = Symbol('REPLAY_REPOSITORY');
