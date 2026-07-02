import { ApiPropertyOptional } from '@nestjs/swagger';
import { CrisisSeverity, CrisisStatus } from '@prisma/client';
import { PaginationQueryDto } from '@shared/application/pagination';
import { IsEnum, IsOptional } from 'class-validator';

export class ListCrisesDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: CrisisStatus, enumName: 'CrisisStatus' })
  @IsOptional()
  @IsEnum(CrisisStatus)
  status?: CrisisStatus;

  @ApiPropertyOptional({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsOptional()
  @IsEnum(CrisisSeverity)
  severity?: CrisisSeverity;
}
