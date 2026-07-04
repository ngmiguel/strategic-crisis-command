import { ApiProperty } from '@nestjs/swagger';
import { CrisisSeverity } from '@prisma/client';
import { IsEnum, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCrisisDto {
  @ApiProperty({ example: 'National Grid Failure' })
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title: string;

  @ApiProperty({
    example: 'Multiple substations are failing across three regions.',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description: string;

  @ApiProperty({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsEnum(CrisisSeverity)
  severity: CrisisSeverity;
}
