import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, isNotEmpty, IsOptional } from 'class-validator';

export class LazyLoadingPathByIdDto {
  @ApiProperty()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsOptional()
  leafType: string = '';

  @ApiProperty()
  @IsOptional()
  nodeLabels: string[] = [''];
}
