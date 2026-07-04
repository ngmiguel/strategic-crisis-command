import { NotFoundException } from '@nestjs/common';
import { SimulationStatus } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { SimulationEngine } from './simulation-engine.service';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';

describe('SimulationEngine', () => {
  const prisma = {
    simulation: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  } as unknown as PrismaService;
  const configService = {
    get: jest.fn().mockReturnValue('0.15'),
  } as unknown as ConfigService;

  const engine = new SimulationEngine(prisma, configService);

  beforeEach(() => jest.clearAllMocks());

  it('should throw when simulation not found', async () => {
    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(engine.runTick('missing')).rejects.toThrow(NotFoundException);
  });

  it('should skip tick when simulation is not running', async () => {
    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue({
      id: 'sim-1',
      crisisId: 'crisis-1',
      status: SimulationStatus.PAUSED,
      tickCount: 5,
      eventProbability: 0.15,
    });

    const result = await engine.runTick('sim-1');

    expect(result).toEqual({ simulationId: 'sim-1', skipped: true });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('should process tick when simulation is running', async () => {
    (prisma.simulation.findUnique as jest.Mock).mockResolvedValue({
      id: 'sim-1',
      crisisId: 'crisis-1',
      status: SimulationStatus.RUNNING,
      tickCount: 0,
      eventProbability: 0,
    });

    const tx = {
      incident: { create: jest.fn() },
      crisisEvent: { create: jest.fn() },
      simulation: { update: jest.fn().mockResolvedValue({ id: 'sim-1', tickCount: 1, status: SimulationStatus.RUNNING, eventProbability: 0 }) },
      simulationSnapshot: { create: jest.fn() },
    };
    (prisma.$transaction as jest.Mock).mockImplementation((fn) => fn(tx));

    const result = await engine.runTick('sim-1');

    expect(result.tickCount).toBe(1);
    expect(tx.simulationSnapshot.create).toHaveBeenCalled();
  });
});
