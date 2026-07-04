import { DecisionOutcome, DecisionType } from '@prisma/client';
import { DecisionImpactCalculator } from './decision-impact-calculator.service';

describe('DecisionImpactCalculator', () => {
  const calculator = new DecisionImpactCalculator();

  it('should return base impact for decision type', () => {
    const impact = calculator.calculateForType(DecisionType.ESCALATE);
    expect(impact.costImpact).toBeGreaterThan(0);
    expect(impact.performanceImpact).toBeGreaterThan(0);
  });

  it('should apply outcome multiplier on failure', () => {
    const failure = calculator.calculateForOutcome(DecisionType.CONTAIN, DecisionOutcome.FAILURE);
    const success = calculator.calculateForOutcome(DecisionType.CONTAIN, DecisionOutcome.SUCCESS);

    expect(failure.costImpact).toBeLessThan(success.costImpact);
    expect(success.performanceImpact).toBeGreaterThan(failure.performanceImpact);
  });
});
