import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationQueryDto } from '@shared/application/pagination';
import { IsOptional, IsUUID } from 'class-validator';

export class ListScoresDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  crisisId?: string;
}
