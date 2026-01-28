import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    description: 'User email',
    example: 'admin@demo.com',
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'demo123',
    minLength: 4,
  })
  @IsString()
  @MinLength(4)
  password: string;
}

export class LoginResponseDto {
  @ApiProperty({
    description: 'JWT access token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'User information',
  })
  user: {
    id: string;
    email: string;
    name: string;
  };
}

export class UserDto {
  @ApiProperty({ description: 'User ID', example: '1' })
  id: string;

  @ApiProperty({ description: 'User email', example: 'admin@demo.com' })
  email: string;

  @ApiProperty({ description: 'User name', example: 'Demo Admin' })
  name: string;
}
