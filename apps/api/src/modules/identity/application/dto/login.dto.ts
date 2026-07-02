import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'operator@scop.local',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    minLength: 8,
    example: 'StrongPassw0rd!',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password!: string;
}
