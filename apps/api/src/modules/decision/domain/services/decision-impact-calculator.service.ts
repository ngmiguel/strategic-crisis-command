import { Injectable } from '@nestjs/common';
import { DecisionOutcome, DecisionType } from '@prisma/client';
import { DecisionImpact, DecisionImpactPolicy } from '../policies/decision-impact.policy';

@Injectable()
export class DecisionImpactCalculator {
  calculateForType(type: DecisionType): DecisionImpact {
    return DecisionImpactPolicy.getBaseImpact(type);
  }

  calculateForOutcome(type: DecisionType, outcome: DecisionOutcome): DecisionImpact {
    const baseImpact = DecisionImpactPolicy.getBaseImpact(type);
    return DecisionImpactPolicy.applyOutcome(baseImpact, outcome);
  }
}
