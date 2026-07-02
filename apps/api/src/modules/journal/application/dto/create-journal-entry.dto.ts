import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JournalEntryType, Prisma } from '@prisma/client';
import { IsEnum, IsObject, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateJournalEntryDto {
  @ApiProperty()
  @IsUUID()
  crisisId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty({ enum: JournalEntryType, enumName: 'JournalEntryType' })
  @IsEnum(JournalEntryType)
  type: JournalEntryType;

  @ApiProperty()
  @IsString()
  @MaxLength(5000)
  message: string;

  @ApiPropertyOptional({ type: 'object', additionalProperties: true })
  @IsOptional()
  @IsObject()
  metadata?: Prisma.InputJsonValue;
}
