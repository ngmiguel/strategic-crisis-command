import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { ReplayCommandHandlers } from './application/commands/handlers/replay.command-handlers';
import { REPLAY_REPOSITORY } from './application/ports/replay.repository';
import { ReplayQueryHandlers } from './application/queries/handlers/replay.query-handlers';
import { ReplayPlayerService } from './domain/services/replay-player.service';
import { PrismaReplayRepository } from './infrastructure/repositories/replay.repository';
import { ReplayController } from './presentation/controllers/replay.controller';

@Module({
  imports: [CqrsModule],
  controllers: [ReplayController],
  providers: [
    RolesGuard,
    ReplayPlayerService,
    ...ReplayCommandHandlers,
    ...ReplayQueryHandlers,
    {
      provide: REPLAY_REPOSITORY,
      useClass: PrismaReplayRepository,
    },
  ],
  exports: [REPLAY_REPOSITORY],
})
export class ReplayModule {}
