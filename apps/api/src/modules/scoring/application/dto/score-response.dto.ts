import { ApiProperty } from '@nestjs/swagger';

export class ScoreResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  crisisId: string;

  @ApiProperty()
  efficiencyScore: number;

  @ApiProperty()
  costScore: number;

  @ApiProperty()
  speedScore: number;

  @ApiProperty()
  overallScore: number;

  @ApiProperty()
  totalCost: number;

  @ApiProperty()
  totalTime: number;

  @ApiProperty()
  decisionsCount: number;

  @ApiProperty()
  calculatedAt: Date;
}
