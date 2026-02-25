import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, Length } from 'class-validator';

export class CredantialsDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  type?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  value?: string;

  @ApiProperty()
  @IsOptional()
  temporary: boolean;
}

export class RolesDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  id: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  name: string;
}
