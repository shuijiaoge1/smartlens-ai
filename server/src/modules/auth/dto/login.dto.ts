import { IsOptional, IsString, IsEnum } from 'class-validator';

export enum LoginMethod {
  GUEST = 'guest',
  PHONE = 'phone',
  WECHAT = 'wechat',
}

export class LoginDto {
  @IsEnum(LoginMethod)
  method: LoginMethod;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  code?: string;

  @IsOptional()
  @IsString()
  wechatCode?: string;

  @IsOptional()
  @IsString()
  deviceId?: string;
}
