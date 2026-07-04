import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { MakeDecisionHandler, ResolveDecisionHandler } from './application/decision.commands';
import { GetDecisionHandler, ListDecisionsHandler } from './application/decision.queries';
import { DecisionImpactCalculator } from './domain/services/decision-impact-calculator.service';
import { DecisionController } from './presentation/decision.controller';

const commandHandlers = [MakeDecisionHandler, ResolveDecisionHandler];
const queryHandlers = [GetDecisionHandler, ListDecisionsHandler];

@Module({
  imports: [CqrsModule],
  controllers: [DecisionController],
  providers: [DecisionImpactCalculator, ...commandHandlers, ...queryHandlers],
})
export class DecisionModule {}
