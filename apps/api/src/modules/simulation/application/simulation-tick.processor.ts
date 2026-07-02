import { Injectable, Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { SimulationEngine } from '../domain/services/simulation-engine.service';
import { SIMULATION_TICK_JOB, SIMULATION_TICKS_QUEUE } from '../simulation.constants';

interface SimulationTickJobPayload {
  simulationId: string;
}

@Injectable()
@Processor(SIMULATION_TICKS_QUEUE)
export class SimulationTickProcessor extends WorkerHost {
  private readonly logger = new Logger(SimulationTickProcessor.name);

  constructor(private readonly simulationEngine: SimulationEngine) {
    super();
  }

  async process(job: Job<SimulationTickJobPayload>) {
    if (job.name !== SIMULATION_TICK_JOB) {
      this.logger.debug(`Ignoring unsupported job ${job.name}`);
      return;
    }

    await this.simulationEngine.runTick(job.data.simulationId);
  }
}
