import { ScoreCalculatorService } from './score-calculator.service';

describe('ScoreCalculatorService', () => {
  const calculator = new ScoreCalculatorService();

  it('should calculate perfect efficiency when all objectives achieved', () => {
    const score = calculator.calculate({
      efficiency: { achievedObjectives: 5, totalObjectives: 5 },
      cost: { totalCost: 10000 },
      speed: { totalResolutionMinutes: 30, incidentsCount: 2 },
      decisionsCount: 10,
    });

    expect(score.efficiencyScore).toBe(100);
    expect(score.overallScore).toBeGreaterThan(0);
  });

  it('should penalize high costs', () => {
    const lowCost = calculator.calculate({
      efficiency: { achievedObjectives: 3, totalObjectives: 5 },
      cost: { totalCost: 500 },
      speed: { totalResolutionMinutes: 45, incidentsCount: 3 },
      decisionsCount: 5,
    });

    const highCost = calculator.calculate({
      efficiency: { achievedObjectives: 3, totalObjectives: 5 },
      cost: { totalCost: 900 },
      speed: { totalResolutionMinutes: 45, incidentsCount: 3 },
      decisionsCount: 5,
    });

    expect(lowCost.costScore).toBeGreaterThan(highCost.costScore);
  });

  it('should reward faster resolution times', () => {
    const fast = calculator.calculate({
      efficiency: { achievedObjectives: 2, totalObjectives: 5 },
      cost: { totalCost: 20000 },
      speed: { totalResolutionMinutes: 30, incidentsCount: 3 },
      decisionsCount: 8,
    });

    const slow = calculator.calculate({
      efficiency: { achievedObjectives: 2, totalObjectives: 5 },
      cost: { totalCost: 20000 },
      speed: { totalResolutionMinutes: 300, incidentsCount: 3 },
      decisionsCount: 8,
    });

    expect(fast.speedScore).toBeGreaterThan(slow.speedScore);
  });
});
