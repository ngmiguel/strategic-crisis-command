import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { IncidentStatus } from '@prisma/client';
import { ObjectiveStatus } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { ScoreCalculatorService } from '../../../domain/services/score-calculator.service';
import { IScoreRepository, SCORE_REPOSITORY } from '../../ports/score.repository';
import { CalculateScoreCommand } from '../calculate-score.command';

@Injectable()
@CommandHandler(CalculateScoreCommand)
export class CalculateScoreHandler implements ICommandHandler<CalculateScoreCommand> {
  constructor(
    @Inject(SCORE_REPOSITORY)
    private readonly scoreRepository: IScoreRepository,
    private readonly scoreCalculator: ScoreCalculatorService,
    private readonly prisma: PrismaService,
  ) {}

  async execute(command: CalculateScoreCommand) {
    const crisis = await this.prisma.crisis.findUnique({
      where: { id: command.crisisId },
      select: { id: true },
    });
    if (!crisis) {
      throw new NotFoundException(`Crisis ${command.crisisId} not found.`);
    }

    const [totalObjectives, achievedObjectives, decisionAggregate, incidents] = await Promise.all([
      this.prisma.objective.count({
        where: { crisisId: command.crisisId },
      }),
      this.prisma.objective.count({
        where: { crisisId: command.crisisId, status: ObjectiveStatus.ACHIEVED },
      }),
      this.prisma.decision.aggregate({
        where: { crisisId: command.crisisId },
        _sum: { costImpact: true },
        _count: { id: true },
      }),
      this.prisma.incident.findMany({
        where: { crisisId: command.crisisId },
        select: { status: true, createdAt: true, updatedAt: true },
      }),
    ]);

    const totalResolutionMinutes = this.calculateTotalResolutionMinutes(incidents);
    const calculated = this.scoreCalculator.calculate({
      efficiency: {
        achievedObjectives,
        totalObjectives,
      },
      cost: {
        totalCost: decisionAggregate._sum.costImpact ?? 0,
      },
      speed: {
        totalResolutionMinutes,
        incidentsCount: incidents.length,
      },
      decisionsCount: decisionAggregate._count.id,
    });

    return this.scoreRepository.create({
      crisisId: command.crisisId,
      ...calculated,
      calculatedAt: new Date(),
    });
  }

  private calculateTotalResolutionMinutes(
    incidents: Array<{ status: IncidentStatus; createdAt: Date; updatedAt: Date }>,
  ): number {
    const now = Date.now();

    return incidents.reduce((sum, incident) => {
      const isResolved =
        incident.status === IncidentStatus.RESOLVED || incident.status === IncidentStatus.CLOSED;

      const endTime = isResolved ? incident.updatedAt.getTime() : now;
      const minutes = Math.max(0, Math.round((endTime - incident.createdAt.getTime()) / 60000));
      return sum + minutes;
    }, 0);
  }
}

export const ScoringCommandHandlers = [CalculateScoreHandler];
