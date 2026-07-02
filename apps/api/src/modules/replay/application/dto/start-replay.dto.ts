import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class StartReplayDto {
  @ApiProperty()
  @IsUUID()
  simulationId: string;

  @ApiProperty()
  @IsUUID()
  userId: string;
}
