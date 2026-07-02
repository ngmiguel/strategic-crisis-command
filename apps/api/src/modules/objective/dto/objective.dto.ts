import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ObjectiveStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '@shared/application/pagination';

export class CreateObjectiveDto {
  @ApiProperty()
  @IsUUID()
  crisisId: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  description: string;

  @ApiPropertyOptional({ enum: ObjectiveStatus, default: ObjectiveStatus.PENDING })
  @IsOptional()
  @IsEnum(ObjectiveStatus)
  status?: ObjectiveStatus;

  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  priority?: number;

  @ApiPropertyOptional({ default: 100, minimum: 0 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  targetValue?: number;

  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  currentValue?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  deadline?: string;
}

export class UpdateObjectiveProgressDto {
  @ApiProperty({ minimum: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  currentValue: number;
}

export class CompleteObjectiveDto {
  @ApiPropertyOptional({ minimum: 0 })
  @Type(() => Number)
  @IsOptional()
  @IsNumber()
  @Min(0)
  currentValue?: number;
}

export class FailObjectiveDto {
  @ApiPropertyOptional({ description: 'Optional failure reason for audit trail' })
  @IsOptional()
  @IsString()
  reason?: string;
}

export class ListObjectivesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  crisisId?: string;

  @ApiPropertyOptional({ enum: ObjectiveStatus })
  @IsOptional()
  @IsEnum(ObjectiveStatus)
  status?: ObjectiveStatus;

  @ApiPropertyOptional({ minimum: 1 })
  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  priority?: number;
}

export class ObjectiveResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  crisisId: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ enum: ObjectiveStatus })
  status: ObjectiveStatus;

  @ApiProperty()
  priority: number;

  @ApiProperty()
  targetValue: number;

  @ApiProperty()
  currentValue: number;

  @ApiPropertyOptional()
  deadline?: Date | null;
}
