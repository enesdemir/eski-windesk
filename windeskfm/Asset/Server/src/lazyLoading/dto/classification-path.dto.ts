import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsString } from 'class-validator';

export class ClassificationPathDto {
  @ApiProperty()
  @IsString({ each: true })
  // @IsOptional()
  path: string[];
}
