import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNumber, IsOptional, IsString, Length, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CredantialsDto } from '../repositories/credantials.dto';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';
import { ContainerType, ProcessType } from './create-group.dto';
const moment = require('moment-timezone');

export enum DateFormat {
  Format_1 = 'YYYY-MM-DD HH:mm:ss',
  Format_2 = 'DD-MM-YYYY HH:mm:ss',
  Format_3 = 'MM-DD-YYYY HH:mm:ss',
}
/**
 * Create User Dto
 */
export class CreateUserDto {
  /**
   * User Phone Number
   */
  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  username: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(4, 50)
  firstName: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(4, 50)
  lastName: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  //@Length(6, 50)
  email: string;

  @ApiProperty({ default: moment.tz.guess() })
  @IsOptional()
  @IsString()
  @Length(1, 30)
  timeZone: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 10)
  language: string;

  @IsOptional()
  @ApiProperty({ enum: DateFormat })
  @IsEnum(DateFormat)
  dateFormat: DateFormat;

  @ApiProperty({ isArray: true, type: CredantialsDto })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => CredantialsDto)
  credentials: CredantialsDto[];

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  title?: string = 'Technical Personnel';
}
export class UserCreateObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}
export class UpdateUserGroupDto {
  /**
   * User Phone Number
   */
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsOptional()
  @IsString()
  @Length(1, 50)
  workSpaceId: string;

  @ApiProperty()
  @IsArray()
  workSpaceLabel: string[];
}

export class UserToContainerGroupDto {
  /**
   * User Phone Number
   */
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty()
  @IsString()
  @Length(1, 50)
  groupId: string;

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty({ enum: ProcessType, default: ProcessType.ADD })
  @IsEnum(ProcessType)
  processType: ProcessType;
}

export class UserToContainerGroupsDto {
  /**
   * User Phone Number
   */
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];

  @ApiProperty({
    isArray: true,
    type: String,
  })
  @IsArray()
  groupIds: string[];

  @ApiProperty()
  @IsNumber()
  containerId: number;

  @ApiProperty({ enum: ContainerType, default: ContainerType.WORKSPACE })
  @IsEnum(ContainerType)
  containerType: ContainerType;

  @ApiProperty({ enum: ProcessType, default: ProcessType.ADD })
  @IsEnum(ProcessType)
  processType: ProcessType;
}


export class LoginDto {
  @ApiProperty()
  @IsString()
  @Length(4, 50)
  username: string;

  @ApiProperty()
  @IsString()
  @Length(4, 50)
  password: string;
}

export class LoginMobileDto {
  @ApiProperty()
  @IsString()
  @Length(4, 50)
  username: string;

  @ApiProperty()
  @IsString()
  @Length(4, 50)
  password: string;

  @ApiProperty()
  @IsString()
  firebaseToken: string;
}

export class AutoRefreshTokenDto {
  @ApiProperty()
  @IsString()
  refresh_token: string;
}

export class UserIdDto {
  /**
   * User Phone Number
   */
  @ApiProperty({
    isArray: true,
    type: UserCreateObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserCreateObject)
  userIdArray: UserCreateObject[];
}

export class UserGetObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;
}

export class UserGetDto {
  @ApiProperty({
    isArray: true,
    type: UserGetObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => UserGetObject)
  userGetArray: UserGetObject[];
}
