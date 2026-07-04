import { ApiProperty } from '@nestjs/swagger';
import { CrisisSeverity, IncidentStatus, IncidentType } from '@prisma/client';

export class IncidentResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  crisisId: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ enum: IncidentType, enumName: 'IncidentType' })
  type: IncidentType;

  @ApiProperty({ enum: IncidentStatus, enumName: 'IncidentStatus' })
  status: IncidentStatus;

  @ApiProperty({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  severity: CrisisSeverity;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;

  @ApiProperty()
  impactScore: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
