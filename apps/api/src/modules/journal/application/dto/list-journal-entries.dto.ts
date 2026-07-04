import { ApiPropertyOptional } from '@nestjs/swagger';
import { JournalEntryType } from '@prisma/client';
import { PaginationQueryDto } from '@shared/application/pagination';
import { IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

export class ListJournalEntriesDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  crisisId?: string;

  @ApiPropertyOptional({ enum: JournalEntryType, enumName: 'JournalEntryType' })
  @IsOptional()
  @IsEnum(JournalEntryType)
  type?: JournalEntryType;

  @ApiPropertyOptional({
    description: 'Start date in ISO format',
    example: '2026-07-01T00:00:00.000Z',
  })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({
    description: 'End date in ISO format',
    example: '2026-07-02T23:59:59.000Z',
  })
  @IsOptional()
  @IsDateString()
  to?: string;
}
