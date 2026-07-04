import { ApiPropertyOptional } from '@nestjs/swagger';
import { CrisisSeverity, IncidentStatus } from '@prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateIncidentDto {
  @ApiPropertyOptional({ example: 'Regional telecom outage - escalated' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsOptional()
  @IsEnum(CrisisSeverity)
  severity?: CrisisSeverity;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  impactScore?: number;
}

export class UpdateIncidentStatusDto {
  @ApiPropertyOptional({ enum: IncidentStatus, enumName: 'IncidentStatus' })
  @IsEnum(IncidentStatus)
  status: IncidentStatus;
}
