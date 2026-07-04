import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'operator@scop.local',
    description: 'Unique email used for authentication',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    minLength: 8,
    maxLength: 128,
    example: 'StrongPassw0rd!',
    description: 'Plain password that will be hashed before persistence',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiProperty({
    example: 'Alice',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  firstName!: string;

  @ApiProperty({
    example: 'Johnson',
    maxLength: 50,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  lastName!: string;
}
