import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import {
  PauseSimulationHandler,
  ResumeSimulationHandler,
  StartSimulationHandler,
  StopSimulationHandler,
} from './application/simulation.commands';
import { GetSimulationHandler, ListSimulationsHandler } from './application/simulation.queries';
import { SimulationTickProcessor } from './application/simulation-tick.processor';
import { SimulationEngine } from './domain/services/simulation-engine.service';
import { SimulationController } from './presentation/simulation.controller';
import { SIMULATION_TICKS_QUEUE } from './simulation.constants';

const getNumberConfig = (configService: ConfigService, key: string, fallback: number) => {
  const value = configService.get<string | number>(key);
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? fallback : parsed;
};

const commandHandlers = [
  StartSimulationHandler,
  PauseSimulationHandler,
  ResumeSimulationHandler,
  StopSimulationHandler,
];
const queryHandlers = [GetSimulationHandler, ListSimulationsHandler];

@Module({
  imports: [
    ConfigModule,
    CqrsModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        connection: {
          host: configService.get<string>('REDIS_HOST', 'localhost'),
          port: getNumberConfig(configService, 'REDIS_PORT', 6379),
          password: configService.get<string>('REDIS_PASSWORD') || undefined,
        },
      }),
    }),
    BullModule.registerQueue({
      name: SIMULATION_TICKS_QUEUE,
    }),
  ],
  controllers: [SimulationController],
  providers: [SimulationEngine, SimulationTickProcessor, ...commandHandlers, ...queryHandlers],
})
export class SimulationModule {}
