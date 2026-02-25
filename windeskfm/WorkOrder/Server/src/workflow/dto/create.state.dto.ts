import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';

export enum LabelTypeEnum {
  USER = 'User',
  GROUP = 'UserGroup',
}


export enum stateGetTypeEnum {
  ALL = 'all',
  DIVIDED = 'divided',
}

export enum ApproveTypeEnum {
  SERIAL = 'Serial',
  PARALLEL = 'Parallel',
}

export class AllowedStateObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  stateId: string;
}

export class AssigneeObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @IsEnum(LabelTypeEnum)
  @ApiProperty({
    description: 'description of label type',
    enum: LabelTypeEnum,
  })
  label: LabelTypeEnum;
}

export class ApproveObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  groupId: string;

  @ApiProperty()
  @IsBoolean()
  signIsRequired: boolean = true;
}

export class CreateStateDto {
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workFlowId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  mainStateId: string;


  @ApiProperty()
  @IsOptional()
  isDefault: boolean = false;

  @ApiProperty()
  @IsOptional()
  isFinalState: boolean = false;

  @ApiProperty()
  @IsOptional()
  isDMN: boolean = false;

  
  @ApiProperty()
  @IsOptional()
  isAutoAssign: boolean = false;

  @ApiProperty()
  @IsOptional()
  hasAutoNote: boolean = false;

  @ApiProperty()
  @IsOptional()
  isRequestTypeEditable: boolean = false;


  @ApiProperty()
  @IsOptional()
  isAllowRelatedIssueCreation: boolean = false;


  @ApiProperty()
  @IsOptional()
  isSubSlaTimeExtentionState: boolean = false;

  @ApiProperty()
  @IsOptional()
  isNew: boolean = false;

 @ApiProperty()
  @IsOptional()
  workSpaceWorkflowState: number;

  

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

  @ApiProperty()
  @IsOptional()
  code: string;

  @ApiProperty()
  @IsOptional()
  stateColor: string;

  @ApiProperty()
  @IsOptional()
  isExcluded: boolean = false;

  @ApiProperty()
  @IsOptional()
  isRelatedIssueTargetState: boolean = false;

  @ApiProperty()
  @IsOptional()
  isIdentityCardState: boolean = false;

  @ApiProperty()
  @IsOptional()
  isAnnex22State: boolean = false;

  @ApiProperty()
  @IsOptional()
  canceledState: boolean = false;
}



export class ApproverDto {
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workSpaceId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  workFlowId: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  stateId: string;


  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  nextStateId: string;

  @IsEnum(ApproveTypeEnum)
  @IsOptional()
  @ApiProperty({
    description: 'description of label type',
    enum: ApproveTypeEnum,
  })
  approveType: ApproveTypeEnum;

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