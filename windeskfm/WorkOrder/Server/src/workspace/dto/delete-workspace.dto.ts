import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsOptional, ValidateNested } from "class-validator";
import { IsStringWithI18nMessage, i18nValidationMessageEnum } from "@signumtte/ifmcommon/dist";

export class UserDeleteObject {

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id:string;
  }
  export class UserDeleteArrayDto {
    @ApiProperty({
      isArray: true,
      type: UserDeleteObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => UserDeleteObject)
    userIdArray: UserDeleteObject[];
  }
