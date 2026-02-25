import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFormResponseDto {
  @ApiProperty()
  @IsString()
  responseJson: string;

  @ApiProperty()
  @IsNumber()
  revisionId: number;

  @ApiProperty()
  @IsOptional()
  isDraft?: boolean = true;

  @ApiProperty()
  @IsString()
  realm: string;
}

export class UpdateFormResponseDto {
  @ApiProperty()
  @IsNumber()
  formResponseId: number;

  @ApiProperty()
  @IsString()
  responseJson: string;
}
