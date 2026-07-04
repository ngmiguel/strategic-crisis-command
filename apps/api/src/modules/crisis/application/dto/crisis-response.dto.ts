import { ApiProperty } from '@nestjs/swagger';
import { CrisisSeverity, CrisisStatus } from '@prisma/client';

export class CrisisResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ enum: CrisisStatus, enumName: 'CrisisStatus' })
  status: CrisisStatus;

  @ApiProperty({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  severity: CrisisSeverity;

  @ApiProperty()
  commanderId: string;

  @ApiProperty({ nullable: true })
  startedAt: Date | null;

  @ApiProperty({ nullable: true })
  resolvedAt: Date | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
