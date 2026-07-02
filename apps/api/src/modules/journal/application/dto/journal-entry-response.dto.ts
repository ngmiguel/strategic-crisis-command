import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JournalEntryType, Prisma } from '@prisma/client';

export class JournalEntryResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  crisisId: string;

  @ApiPropertyOptional()
  userId: string | null;

  @ApiProperty({ enum: JournalEntryType, enumName: 'JournalEntryType' })
  type: JournalEntryType;

  @ApiProperty()
  message: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  metadata: Prisma.JsonValue;

  @ApiProperty()
  createdAt: Date;
}
