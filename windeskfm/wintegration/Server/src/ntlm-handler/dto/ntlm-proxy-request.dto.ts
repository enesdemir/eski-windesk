import { IsString, IsOptional, IsObject } from 'class-validator';

export class NtlmProxyRequestDto {
  @IsString()
  url: string;

  @IsString()
  method: string;

  @IsString()
  username: string;

  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  domain?: string;

  @IsOptional()
  @IsString()
  data?: string;

  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;
}
