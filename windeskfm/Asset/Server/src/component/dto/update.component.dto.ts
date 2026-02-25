import { PartialType } from '@nestjs/swagger';
import { IsArray, IsNumber, IsObject, IsOptional, IsString } from 'class-validator';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateComponentDto } from './create.component.dto';
import { ApiProperty } from '@nestjs/swagger';
export class UpdateComponentDto extends PartialType(CreateComponentDto) {
  @IsOptional()
  updatedAt = moment().toISOString(true);

  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}


class UpdateComponentStructure{
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsString()
  code: string;

  @ApiProperty()
  @IsArray()
  label: string[];
}
export class UpdateComponentStructureDto {
  @ApiProperty()
  @IsString()
  id: string;

  @ApiProperty()
  @IsObject()
  structure: UpdateComponentStructure;

  @IsString()
  trId: string = 'tr_' + generateUuid();
}

export class BulkUpdateComponentStructureDto {
  @ApiProperty({ type: [UpdateComponentStructureDto] })
  @IsArray()
  items: UpdateComponentStructureDto[];

  @IsString()
  trId: string = 'tr_' + generateUuid();
}


class NewLocation{
  @ApiProperty()
  @IsString()
  id: string;
  
  @ApiProperty()
  @IsString()
  code: string;

  @ApiProperty()
  @IsArray()
  label: string[];
}
export class UpdateComponentInStructureToNewLocationDto {
  @ApiProperty()
  @IsString()
  oldLocationId: string;

  @ApiProperty()
  @IsObject()
  newLocation: NewLocation;
}



export class BulkUpdateComponentInStructureToNewLocationDto {
  @ApiProperty({ type: [UpdateComponentInStructureToNewLocationDto] })
  @IsArray()
  items: UpdateComponentInStructureToNewLocationDto[];
}