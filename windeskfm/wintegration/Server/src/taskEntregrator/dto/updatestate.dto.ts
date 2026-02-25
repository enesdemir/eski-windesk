import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { AssigneeObject, ApproveObject, ApproveTypeEnum } from './create.state.dto';


export class AllowedStateObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  stateId: string;

}

export class UpdateStateDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;


  @ApiProperty()
  @IsOptional()
  isDefault: boolean;

  @IsEnum(ApproveTypeEnum)
  @IsOptional()
  @ApiProperty({
    description: 'description of label type',
    enum: ApproveTypeEnum,
  })
  approveType: ApproveTypeEnum;

  @ApiProperty({
    isArray: true,
    type: AllowedStateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => AllowedStateObject)
  allowedNextStatesArr: AllowedStateObject[];

  @ApiProperty({
    isArray: true,
    type: AssigneeObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => AssigneeObject)
  assigneeObjectArray: AssigneeObject[];

  @ApiProperty({
    isArray: true,
    type: ApproveObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => ApproveObject)
  approveObjectArray: ApproveObject[];

  @ApiProperty({
    isArray: true,
    type: AllowedStateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => AllowedStateObject)
  allowedRejectStatesArr: AllowedStateObject[];
}

