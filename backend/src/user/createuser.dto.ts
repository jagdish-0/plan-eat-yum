import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_]{3,20}$/)
  readonly username: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  readonly email?: string;

  @IsString()
  @MinLength(10)
  @MaxLength(128)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{10,128}$/)
  readonly password: string;
}

export class LoginUserDto {
  @IsString()
  @Matches(/^[a-zA-Z0-9_]{3,20}$/)
  readonly username: string;

  @IsString()
  @MaxLength(128)
  readonly password: string;
}
