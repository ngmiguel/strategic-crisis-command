import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ResourceController } from './resource.controller';
import { ResourceCommandHandlers } from './application/handlers/resource-command.handlers';
import { ResourceQueryHandlers } from './application/handlers/resource-query.handlers';
import { ResourceRepository } from './infrastructure/resource.repository';

@Module({
  imports: [CqrsModule],
  controllers: [ResourceController],
  providers: [ResourceRepository, ...ResourceCommandHandlers, ...ResourceQueryHandlers],
})
export class ResourceModule {}
