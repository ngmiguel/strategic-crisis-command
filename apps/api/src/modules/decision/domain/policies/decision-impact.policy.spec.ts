import { DecisionType, DecisionOutcome } from '@prisma/client';
import { DecisionImpactPolicy } from './decision-impact.policy';

describe('DecisionImpactPolicy', () => {
  it('should calculate higher cost for EVACUATE than COMMUNICATE', () => {
    const evacuate = DecisionImpactPolicy.getBaseImpact(DecisionType.EVACUATE);
    const communicate = DecisionImpactPolicy.getBaseImpact(DecisionType.COMMUNICATE);
    expect(evacuate.costImpact).toBeGreaterThan(communicate.costImpact);
  });

  it('should apply outcome multipliers correctly', () => {
    const base = DecisionImpactPolicy.getBaseImpact(DecisionType.CONTAIN);
    const success = DecisionImpactPolicy.applyOutcome(base, DecisionOutcome.SUCCESS);
    const failure = DecisionImpactPolicy.applyOutcome(base, DecisionOutcome.FAILURE);

    expect(success.performanceImpact).toBeGreaterThan(failure.performanceImpact);
    expect(failure.costImpact).toBeLessThan(0);
  });

  it('should return baseline impacts for all decision types', () => {
    const types = Object.values(DecisionType);
    for (const type of types) {
      const impact = DecisionImpactPolicy.getBaseImpact(type);
      expect(impact.costImpact).toBeGreaterThanOrEqual(0);
      expect(impact.timeImpact).toBeLessThanOrEqual(0);
    }
  });
});
