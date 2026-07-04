import { ApiProperty } from '@nestjs/swagger';
import { EventType } from '@prisma/client';

export class EventResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  crisisId: string;

  @ApiProperty({ nullable: true })
  incidentId: string | null;

  @ApiProperty({ enum: EventType, enumName: 'EventType' })
  type: EventType;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ type: 'object', additionalProperties: true })
  payload: Record<string, unknown>;

  @ApiProperty({ nullable: true })
  probability: number | null;

  @ApiProperty()
  occurredAt: Date;
}
