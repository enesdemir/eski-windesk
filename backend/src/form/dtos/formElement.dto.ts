import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean } from 'class-validator';

export class FormElementDto {
  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isRequired?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  inputType?: string;
}
