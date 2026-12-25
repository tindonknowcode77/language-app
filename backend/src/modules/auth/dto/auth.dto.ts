import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import type { UserRole } from '../../../common/decorators/current-user.decorator';

export class RegisterDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;

  @IsString()
  @MinLength(2)
  displayName!: string;

  @IsOptional()
  @IsString()
  nativeLanguage?: string;

  @IsOptional()
  @IsString()
  targetLanguage?: string;
}

export class AdminRegisterDto extends RegisterDto {
  @IsString()
  @MinLength(1)
  adminSetupKey!: string;
}

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(6)
  password!: string;
}

export class GoogleAuthDto {
  @IsString()
  @MinLength(10)
  idToken!: string;

  @IsOptional()
  @IsIn(['user', 'admin'])
  loginAs?: UserRole;
}
