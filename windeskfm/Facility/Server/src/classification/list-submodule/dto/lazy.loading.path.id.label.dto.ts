import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, isNotEmpty, IsOptional, ValidateNested } from 'class-validator';
import { IdLabelDto } from './id.label.dto';

export class LazyLoadingPathByIdAndLabelDto {
 
  @ApiProperty({type: IdLabelDto})
  @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
  @Type(() => IdLabelDto)
  idsLabels: IdLabelDto[];

  @ApiProperty()
  @IsOptional()
  leafType: string = '';
  
  @ApiProperty()
  @IsOptional()
  formCode?: string = '';

  @ApiProperty()
  @IsOptional()
  variableName?: string = '';

}
