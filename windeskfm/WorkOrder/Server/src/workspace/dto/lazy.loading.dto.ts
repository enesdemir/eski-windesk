import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class LazyLoadingDto {
  @ApiProperty()
  @IsOptional()
  id: string;

  @ApiProperty()
  @IsOptional()
  labels: string[];

 
}
