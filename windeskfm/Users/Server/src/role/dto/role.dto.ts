import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon/dist';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, ValidateNested,IsBoolean } from 'class-validator';

export class RoleObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name: string;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  composite: boolean; // it is not working. It will be fixed
}

export class RoleCreateDto {
  @ApiProperty({
    isArray: true,
    type: RoleObject,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => RoleObject)
  roleCreateArray: RoleObject[];
}


export class CompositeSubRolesDto {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  compositeRoleId: string;
}