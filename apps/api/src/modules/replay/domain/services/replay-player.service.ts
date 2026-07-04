import { Injectable } from '@nestjs/common';
import { SimulationSnapshot } from '@prisma/client';

@Injectable()
export class ReplayPlayerService {
  getInitialTick(firstSnapshot: SimulationSnapshot): number {
    return firstSnapshot.tickNumber;
  }

  getStep(step?: number): number {
    if (!step || Number.isNaN(step)) {
      return 1;
    }
    return Math.max(1, Math.floor(step));
  }
}
