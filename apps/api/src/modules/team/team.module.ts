import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { TeamController } from './team.controller';
import { TeamCommandHandlers } from './application/handlers/team-command.handlers';
import { TeamQueryHandlers } from './application/handlers/team-query.handlers';
import { TeamRepository } from './infrastructure/team.repository';

@Module({
  imports: [CqrsModule],
  controllers: [TeamController],
  providers: [TeamRepository, ...TeamCommandHandlers, ...TeamQueryHandlers],
})
export class TeamModule {}
