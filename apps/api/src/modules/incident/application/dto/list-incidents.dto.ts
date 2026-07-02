import { ApiPropertyOptional } from '@nestjs/swagger';
import { CrisisSeverity, IncidentStatus, IncidentType } from '@prisma/client';
import { PaginationQueryDto } from '@shared/application/pagination';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

export class ListIncidentsDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  crisisId?: string;

  @ApiPropertyOptional({ enum: IncidentType, enumName: 'IncidentType' })
  @IsOptional()
  @IsEnum(IncidentType)
  type?: IncidentType;

  @ApiPropertyOptional({ enum: IncidentStatus, enumName: 'IncidentStatus' })
  @IsOptional()
  @IsEnum(IncidentStatus)
  status?: IncidentStatus;

  @ApiPropertyOptional({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsOptional()
  @IsEnum(CrisisSeverity)
  severity?: CrisisSeverity;
}
