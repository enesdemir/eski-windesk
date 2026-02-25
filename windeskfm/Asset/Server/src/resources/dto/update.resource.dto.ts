import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';
import * as moment from 'moment';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CreateResourceDtoV2 } from './create.resource.dto';

export class UpdateResourceDto extends PartialType(CreateResourceDtoV2) {
  @IsOptional()
  updatedAt = moment().toISOString(true);

  @IsOptional()
  trId: string = 'tr_' + generateUuid();
}

export class ResourceMultipleUpdateDto{
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id:string;
  
  @ApiProperty()
  @Type(() => UpdateResourceDto)
  @ValidateNested({ each: true })
  newData:UpdateResourceDto;
}



export class ResourceUpdateDto {
  @ApiProperty({
    isArray: true,
    type: ResourceMultipleUpdateDto,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ResourceMultipleUpdateDto)
  updateResourceArr: ResourceMultipleUpdateDto[];
}