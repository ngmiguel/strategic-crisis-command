import { Injectable } from '@nestjs/common';

interface EfficiencyInput {
  achievedObjectives: number;
  totalObjectives: number;
}

interface CostInput {
  totalCost: number;
}

interface SpeedInput {
  totalResolutionMinutes: number;
  incidentsCount: number;
}

export interface ScoreCalculationInput {
  efficiency: EfficiencyInput;
  cost: CostInput;
  speed: SpeedInput;
  decisionsCount: number;
}

export interface ScoreCalculationResult {
  efficiencyScore: number;
  costScore: number;
  speedScore: number;
  overallScore: number;
  totalCost: number;
  totalTime: number;
  decisionsCount: number;
}

@Injectable()
export class ScoreCalculatorService {
  calculate(input: ScoreCalculationInput): ScoreCalculationResult {
    const efficiencyScore = this.calculateEfficiencyScore(input.efficiency);
    const costScore = this.calculateCostScore(input.cost);
    const speedScore = this.calculateSpeedScore(input.speed);
    const overallScore = this.round(efficiencyScore * 0.45 + costScore * 0.3 + speedScore * 0.25);

    return {
      efficiencyScore,
      costScore,
      speedScore,
      overallScore,
      totalCost: this.round(input.cost.totalCost),
      totalTime: Math.max(0, Math.round(input.speed.totalResolutionMinutes)),
      decisionsCount: Math.max(0, input.decisionsCount),
    };
  }

  private calculateEfficiencyScore(input: EfficiencyInput): number {
    if (input.totalObjectives <= 0) {
      return 0;
    }
    return this.round((input.achievedObjectives / input.totalObjectives) * 100);
  }

  private calculateCostScore(input: CostInput): number {
    const normalizedCost = Math.max(0, input.totalCost);
    const score = 100 - Math.min(normalizedCost / 10, 100);
    return this.round(score);
  }

  private calculateSpeedScore(input: SpeedInput): number {
    if (input.incidentsCount <= 0) {
      return 100;
    }

    const averageMinutes = input.totalResolutionMinutes / input.incidentsCount;
    const score = 100 - Math.min(averageMinutes / 3, 100);
    return this.round(score);
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
