import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { DecisionOutcome, DecisionType, Prisma } from '@prisma/client';
import { PrismaService } from '@shared/infrastructure/prisma/prisma.service';
import { DecisionImpactCalculator } from '../domain/services/decision-impact-calculator.service';

export interface MakeDecisionInput {
  crisisId: string;
  incidentId?: string;
  userId: string;
  teamId?: string;
  type: DecisionType;
  title: string;
  description: string;
}

export interface ResolveDecisionInput {
  decisionId: string;
  outcome: DecisionOutcome;
  costImpact?: number;
  timeImpact?: number;
  resourceImpact?: number;
  performanceImpact?: number;
}

export class MakeDecisionCommand {
  constructor(public readonly input: MakeDecisionInput) {}
}

export class ResolveDecisionCommand {
  constructor(public readonly input: ResolveDecisionInput) {}
}

@Injectable()
@CommandHandler(MakeDecisionCommand)
export class MakeDecisionHandler implements ICommandHandler<MakeDecisionCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly impactCalculator: DecisionImpactCalculator,
  ) {}

  async execute(command: MakeDecisionCommand) {
    const { input } = command;

    const [crisis, user, incident, team] = await Promise.all([
      this.prisma.crisis.findUnique({ where: { id: input.crisisId }, select: { id: true } }),
      this.prisma.user.findUnique({ where: { id: input.userId }, select: { id: true } }),
      input.incidentId
        ? this.prisma.incident.findUnique({ where: { id: input.incidentId }, select: { id: true } })
        : Promise.resolve(null),
      input.teamId
        ? this.prisma.team.findUnique({ where: { id: input.teamId }, select: { id: true } })
        : Promise.resolve(null),
    ]);

    if (!crisis) {
      throw new NotFoundException(`Crisis ${input.crisisId} was not found`);
    }
    if (!user) {
      throw new NotFoundException(`User ${input.userId} was not found`);
    }
    if (input.incidentId && !incident) {
      throw new NotFoundException(`Incident ${input.incidentId} was not found`);
    }
    if (input.teamId && !team) {
      throw new NotFoundException(`Team ${input.teamId} was not found`);
    }

    const calculatedImpact = this.impactCalculator.calculateForType(input.type);

    const data: Prisma.DecisionUncheckedCreateInput = {
      crisisId: input.crisisId,
      userId: input.userId,
      incidentId: input.incidentId,
      teamId: input.teamId,
      type: input.type,
      title: input.title,
      description: input.description,
      outcome: DecisionOutcome.PENDING,
      costImpact: calculatedImpact.costImpact,
      timeImpact: calculatedImpact.timeImpact,
      resourceImpact: calculatedImpact.resourceImpact,
      performanceImpact: calculatedImpact.performanceImpact,
      decidedAt: new Date(),
    };

    return this.prisma.decision.create({
      data,
      include: {
        incident: true,
        team: true,
      },
    });
  }
}

@Injectable()
@CommandHandler(ResolveDecisionCommand)
export class ResolveDecisionHandler implements ICommandHandler<ResolveDecisionCommand> {
  constructor(
    private readonly prisma: PrismaService,
    private readonly impactCalculator: DecisionImpactCalculator,
  ) {}

  async execute(command: ResolveDecisionCommand) {
    const { input } = command;

    if (input.outcome === DecisionOutcome.PENDING) {
      throw new BadRequestException('Resolved decision outcome cannot be PENDING');
    }

    const decision = await this.prisma.decision.findUnique({
      where: { id: input.decisionId },
      select: { id: true, type: true },
    });

    if (!decision) {
      throw new NotFoundException(`Decision ${input.decisionId} was not found`);
    }

    const calculatedImpact = this.impactCalculator.calculateForOutcome(
      decision.type as DecisionType,
      input.outcome,
    );

    return this.prisma.decision.update({
      where: { id: input.decisionId },
      data: {
        outcome: input.outcome,
        resolvedAt: new Date(),
        costImpact: input.costImpact ?? calculatedImpact.costImpact,
        timeImpact: input.timeImpact ?? calculatedImpact.timeImpact,
        resourceImpact: input.resourceImpact ?? calculatedImpact.resourceImpact,
        performanceImpact: input.performanceImpact ?? calculatedImpact.performanceImpact,
      },
      include: {
        incident: true,
        team: true,
      },
    });
  }
}
