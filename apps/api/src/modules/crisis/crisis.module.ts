import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { CRISIS_REPOSITORY } from './application/ports/crisis.repository';
import { CrisisCommandHandlers } from './application/commands/handlers/crisis.command-handlers';
import { CrisisQueryHandlers } from './application/queries/handlers/crisis.query-handlers';
import { PrismaCrisisRepository } from './infrastructure/repositories/crisis.repository';
import { CrisisController } from './presentation/controllers/crisis.controller';

@Module({
  imports: [CqrsModule],
  controllers: [CrisisController],
  providers: [
    RolesGuard,
    ...CrisisCommandHandlers,
    ...CrisisQueryHandlers,
    {
      provide: CRISIS_REPOSITORY,
      useClass: PrismaCrisisRepository,
    },
  ],
  exports: [CRISIS_REPOSITORY],
})
export class CrisisModule {}
