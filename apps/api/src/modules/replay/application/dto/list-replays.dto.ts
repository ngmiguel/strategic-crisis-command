import { ApiPropertyOptional } from '@nestjs/swagger';
import { ReplayStatus } from '@prisma/client';
import { PaginationQueryDto } from '@shared/application/pagination';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';

export class ListReplaysDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  simulationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ enum: ReplayStatus, enumName: 'ReplayStatus' })
  @IsOptional()
  @IsEnum(ReplayStatus)
  status?: ReplayStatus;
}
