import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsOptional, ValidateNested,IsNumber} from "class-validator";
import { IsStringWithI18nMessage, i18nValidationMessageEnum } from "@signumtte/ifmcommon/dist";
import { number } from "joi";



export class UserObject {

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id: string;

   
  }

export class UserObjectWithEmail extends UserObject {

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  email: string;
}
  
  export class UserDto {
    @ApiProperty({
      isArray: true,
      type: UserObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => UserObject)
    userArray: UserObject[];

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    content: string;
  }

  export class UserDtoWithEmail {
    @ApiProperty({
      isArray: true,
      type: UserObjectWithEmail,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => UserObjectWithEmail)
    userArray: UserObjectWithEmail[];

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    content: string;
  }

 
  export class UserQueryDto {
    @ApiProperty({
      isArray: true,
      type: Array
    })
    @ApiProperty()
    @IsArray()
    userArray: string[];
  }
