import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Prisma, ReplayStatus } from '@prisma/client';

export class ReplayResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  simulationId: string;

  @ApiProperty()
  userId: string;

  @ApiProperty({ enum: ReplayStatus, enumName: 'ReplayStatus' })
  status: ReplayStatus;

  @ApiProperty()
  currentTick: number;

  @ApiPropertyOptional()
  startedAt: Date | null;

  @ApiPropertyOptional()
  completedAt: Date | null;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true, nullable: true })
  currentSnapshot?: Prisma.JsonValue | null;
}
