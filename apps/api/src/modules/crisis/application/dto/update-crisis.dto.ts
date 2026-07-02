import { ApiPropertyOptional } from '@nestjs/swagger';
import { CrisisSeverity } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateCrisisDto {
  @ApiPropertyOptional({ example: 'National Grid Failure - Phase 2' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional({
    example: 'Updated operational context and impact assessment.',
  })
  @IsOptional()
  @IsString()
  @MinLength(10)
  @MaxLength(5000)
  description?: string;

  @ApiPropertyOptional({ enum: CrisisSeverity, enumName: 'CrisisSeverity' })
  @IsOptional()
  @IsEnum(CrisisSeverity)
  severity?: CrisisSeverity;
}
