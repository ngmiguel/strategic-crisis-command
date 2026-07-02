import { DecisionOutcome, DecisionType } from '@prisma/client';

export interface DecisionImpact {
  costImpact: number;
  timeImpact: number;
  resourceImpact: number;
  performanceImpact: number;
}

const BASE_DECISION_IMPACTS: Record<DecisionType, DecisionImpact> = {
  [DecisionType.ALLOCATE_RESOURCE]: {
    costImpact: 2500,
    timeImpact: -10,
    resourceImpact: -15,
    performanceImpact: 12,
  },
  [DecisionType.DEPLOY_TEAM]: {
    costImpact: 4200,
    timeImpact: -20,
    resourceImpact: -20,
    performanceImpact: 18,
  },
  [DecisionType.ESCALATE]: {
    costImpact: 1200,
    timeImpact: -8,
    resourceImpact: -6,
    performanceImpact: 8,
  },
  [DecisionType.CONTAIN]: {
    costImpact: 3000,
    timeImpact: -15,
    resourceImpact: -18,
    performanceImpact: 16,
  },
  [DecisionType.EVACUATE]: {
    costImpact: 7000,
    timeImpact: -30,
    resourceImpact: -30,
    performanceImpact: 22,
  },
  [DecisionType.COMMUNICATE]: {
    costImpact: 800,
    timeImpact: -6,
    resourceImpact: -4,
    performanceImpact: 6,
  },
  [DecisionType.NEGOTIATE]: {
    costImpact: 1600,
    timeImpact: -12,
    resourceImpact: -8,
    performanceImpact: 10,
  },
  [DecisionType.INVESTIGATE]: {
    costImpact: 2100,
    timeImpact: -9,
    resourceImpact: -10,
    performanceImpact: 11,
  },
  [DecisionType.CUSTOM]: {
    costImpact: 1500,
    timeImpact: -5,
    resourceImpact: -5,
    performanceImpact: 5,
  },
};

const OUTCOME_MULTIPLIER: Record<DecisionOutcome, number> = {
  [DecisionOutcome.PENDING]: 1,
  [DecisionOutcome.SUCCESS]: 1.2,
  [DecisionOutcome.PARTIAL]: 0.8,
  [DecisionOutcome.FAILURE]: -0.6,
};

export class DecisionImpactPolicy {
  static getBaseImpact(type: DecisionType): DecisionImpact {
    return BASE_DECISION_IMPACTS[type];
  }

  static applyOutcome(baseImpact: DecisionImpact, outcome: DecisionOutcome): DecisionImpact {
    const multiplier = OUTCOME_MULTIPLIER[outcome];

    return {
      costImpact: baseImpact.costImpact * multiplier,
      timeImpact: Math.round(baseImpact.timeImpact * multiplier),
      resourceImpact: baseImpact.resourceImpact * multiplier,
      performanceImpact: baseImpact.performanceImpact * multiplier,
    };
  }
}
