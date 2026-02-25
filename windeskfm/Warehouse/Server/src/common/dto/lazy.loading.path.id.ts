import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, isNotEmpty, IsOptional } from 'class-validator';
import { LazyLoadingPathDto } from './lazy.loading.path.dto';

export class LazyLoadingPathIdDto {

  @ApiProperty()
  @IsArray()
  path: string[];

  @ApiProperty()
  @IsOptional()
  leafType: string = '';
 
  @ApiProperty()
  @IsNotEmpty()
  id: string = '';

  @ApiProperty()
  @IsNotEmpty()
  label: string = '';
}

