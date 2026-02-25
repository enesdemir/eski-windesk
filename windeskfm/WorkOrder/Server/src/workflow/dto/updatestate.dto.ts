import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { AssigneeObject } from './create.state.dto';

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

  @ApiProperty()
  @IsOptional()
  isFinalState: boolean ;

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
  isSubSlaTimeExtentionState: boolean = false;

  @ApiProperty()
  @IsOptional()
  isAllowRelatedIssueCreation: boolean = false;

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

