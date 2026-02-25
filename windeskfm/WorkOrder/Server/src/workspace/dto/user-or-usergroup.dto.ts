import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, Length, ValidateNested } from 'class-validator';

export enum ProcessType {
  ADD = 'Add',
  DELETE = 'Delete',
}


export class UserGroupDto{
    @ApiProperty()
    userGroupId:string

    // @ApiProperty()
    // @IsOptional()
    // workSpaceId?:string

    //type:string='UserGroup'
}

export class UserDto{
    @ApiProperty()
    user_id:string;

    // @ApiProperty()
    // @IsOptional()
    // workSpaceId?:string;

    //type:string='User';
}
// export class UserOrUserGroupDto {

//     @ApiProperty()
//     @IsOptional()
//     user?:UserDto

//     @ApiProperty()
//     @IsOptional()
//     userGroup?:UserGroupDto
// }


  export class UserCreateObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class UsersAdminToUserGroupDto {
  
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
 
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  groupId: string;

  @ApiProperty({ enum: ProcessType, default: ProcessType.ADD })
  @IsEnum(ProcessType)
  processType: ProcessType;

}