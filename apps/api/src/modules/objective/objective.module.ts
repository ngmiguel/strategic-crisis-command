import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ObjectiveController } from './objective.controller';
import { ObjectiveCommandHandlers } from './application/handlers/objective-command.handlers';
import { ObjectiveQueryHandlers } from './application/handlers/objective-query.handlers';
import { ObjectiveRepository } from './infrastructure/objective.repository';

@Module({
  imports: [CqrsModule],
  controllers: [ObjectiveController],
  providers: [ObjectiveRepository, ...ObjectiveCommandHandlers, ...ObjectiveQueryHandlers],
})
export class ObjectiveModule {}
