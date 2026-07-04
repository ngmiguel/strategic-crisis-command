import { ApiProperty } from '@nestjs/swagger';
import { CrisisSeverity, IncidentType } from '@prisma/client';
import { IsEnum, IsNumber, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateIncidentDto {
  @ApiProperty()
  @IsString()
  crisisId: string;

  @ApiProperty({ example: 'Regional telecom outage' })
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title: string;

  @ApiProperty({ example: 'Core backbone links are unstable in the west region.' })
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @ApiProperty({ enum: IncidentType, enumName: 'IncidentType' })
  @IsEnum(IncidentType)
  type: IncidentType;

  @ApiProperty({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsEnum(CrisisSeverity)
  severity: CrisisSeverity;

  @ApiProperty()
  @IsNumber()
  latitude: number;

  @ApiProperty()
  @IsNumber()
  longitude: number;

  @ApiProperty({ example: 65.5 })
  @IsNumber()
  impactScore: number;
}
