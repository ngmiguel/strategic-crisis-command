import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { IncidentCommandHandlers } from './application/commands/handlers/incident.command-handlers';
import { INCIDENT_REPOSITORY } from './application/ports/incident.repository';
import { IncidentQueryHandlers } from './application/queries/handlers/incident.query-handlers';
import { PrismaIncidentRepository } from './infrastructure/repositories/incident.repository';
import { IncidentController } from './presentation/controllers/incident.controller';

@Module({
  imports: [CqrsModule],
  controllers: [IncidentController],
  providers: [
    RolesGuard,
    ...IncidentCommandHandlers,
    ...IncidentQueryHandlers,
    {
      provide: INCIDENT_REPOSITORY,
      useClass: PrismaIncidentRepository,
    },
  ],
  exports: [INCIDENT_REPOSITORY],
})
export class IncidentModule {}
