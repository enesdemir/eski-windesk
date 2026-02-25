import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsString } from 'class-validator';

export class ClassificationPathDto {
  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  // @IsOptional()
  path: string[];
}
