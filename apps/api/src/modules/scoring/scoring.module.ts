import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { RolesGuard } from '@modules/identity/presentation/guards/roles.guard';
import { ScoringCommandHandlers } from './application/commands/handlers/calculate-score.handler';
import { SCORE_REPOSITORY } from './application/ports/score.repository';
import { ScoringQueryHandlers } from './application/queries/handlers/score.query-handlers';
import { ScoreCalculatorService } from './domain/services/score-calculator.service';
import { PrismaScoreRepository } from './infrastructure/repositories/score.repository';
import { ScoringController } from './presentation/controllers/scoring.controller';

@Module({
  imports: [CqrsModule],
  controllers: [ScoringController],
  providers: [
    RolesGuard,
    ScoreCalculatorService,
    ...ScoringCommandHandlers,
    ...ScoringQueryHandlers,
    {
      provide: SCORE_REPOSITORY,
      useClass: PrismaScoreRepository,
    },
  ],
  exports: [SCORE_REPOSITORY, ScoreCalculatorService],
})
export class ScoringModule {}
