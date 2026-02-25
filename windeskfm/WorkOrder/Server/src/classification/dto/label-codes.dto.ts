import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class LabelCodesDto {
  @ApiProperty({
    description: 'Classification label',
    example: 'IssueRequestType',
  })
  @IsString()
  @IsNotEmpty()
  label: string;

  @ApiProperty({
    description: 'Array of classification codes',
    example: ['CODE1', 'CODE2'],
    type: [String],
  })
  @IsArray()
  @IsNotEmpty()
  code: string[];
}
