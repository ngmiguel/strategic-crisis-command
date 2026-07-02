import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { EventCommandHandlers } from './application/commands/handlers/event.command-handlers';
import { EVENT_REPOSITORY } from './application/ports/event.repository';
import { EventQueryHandlers } from './application/queries/handlers/event.query-handlers';
import { PrismaEventRepository } from './infrastructure/repositories/event.repository';
import { EventController } from './presentation/controllers/event.controller';

@Module({
  imports: [CqrsModule],
  controllers: [EventController],
  providers: [
    RolesGuard,
    ...EventCommandHandlers,
    ...EventQueryHandlers,
    {
      provide: EVENT_REPOSITORY,
      useClass: PrismaEventRepository,
    },
  ],
  exports: [EVENT_REPOSITORY],
})
export class EventModule {}
