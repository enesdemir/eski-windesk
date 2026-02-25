import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, isNotEmpty, IsOptional } from 'class-validator';

export class LazyLoadingPathByIdDto {
  @ApiProperty()
  @IsNotEmpty()
  ids: number[];

  @ApiProperty()
  @IsOptional()
  leafType: string = '';

  @ApiProperty()
  @IsOptional()
  nodeLabels: string[] = [''];
}
