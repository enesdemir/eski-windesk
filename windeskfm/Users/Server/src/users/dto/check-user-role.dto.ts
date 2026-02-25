import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional, IsString, Length, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CredantialsDto } from '../repositories/credantials.dto';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';


  
export class UserIdObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class RoleObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;
}

  export class CustomRoleUpdateDto {
    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    workSpaceId: string;

    @ApiProperty({
      isArray: true,
      type: RoleObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => RoleObject)
    roleNames: RoleObject[];

    @ApiProperty({
      isArray: true,
      type: UserIdObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => UserIdObject)
    userIds: UserIdObject[];
  }


  export class GetRolesDto {

    @ApiProperty({
      isArray: true,
      type: UserIdObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => UserIdObject)
    userIds: UserIdObject[];


    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    workSpaceId: string;

  }

