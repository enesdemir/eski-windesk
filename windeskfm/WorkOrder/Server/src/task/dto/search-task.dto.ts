import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsNumber, IsOptional, Max, Min, ValidateNested } from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';

export class SearchTaskObject {

    @ApiProperty()
    @IsArray()
    label:string[];

    @ApiProperty()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    code?:string;

    @ApiProperty()
    @IsOptional()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    referenceId?:string;
  }
  
  export class SearchTaskDto {
    @ApiProperty({
      isArray: true,
      type: SearchTaskObject,
    })
    @IsOptional()
    @ValidateNested({ each: true })
    @IsArray({ always: true })
    @Type(() => SearchTaskObject)
    searchTaskArray: SearchTaskObject[];
  }
  


  export enum TaskRelationEnum{

    WOCATEGORY="WOCATEGORY",
    REQUESTEDBY="REQUESTEDBY",
    REQUESTTYPE="REQUESTTYPE",
    REQUESTEDSPACES="REQUESTEDSPACES",
    REQUESTEDCOMPONENTS="REQUESTEDCOMPONENTS"
  }

  export enum TaskNodeOfRelationEnum{

    WOCATEGORY="WoCategory",
    REQUESTEDBY="User",
    REQUESTTYPE="RequestType",
    REQUESTEDSPACES="FacilityStructure",
    REQUESTEDCOMPONENTS="Component"
  }