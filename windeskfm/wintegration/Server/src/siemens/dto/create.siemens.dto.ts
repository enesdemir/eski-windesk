import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsNumber,
  IsOptional,
  Max,
  MaxLength,
  Min,
  ValidateNested,
  IsEnum,
  IsBoolean,
  IsString,
} from 'class-validator';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
const moment = require('moment');

export enum WoCategoryEnum {
  OTHER = 'WoCategory4',
  BUILDING = 'WoCategory3',
  MECHANIC = 'WoCategory1',
  ELECTRICITY = 'WoCategory2',
}

export enum WoCreationTypeEnum {
  AUTOMATIC = 0,
  MANUAL = 1,
  PREDICTED_MAINTENANCE = 2,
}

export enum RequestTypeEnum {
  FAILURE_REQUEST = 'RequestType1',
  ELECTRICITY = 'RequestType1a',
  MECHANIC = 'RequestType1b',
  VENTILATION__AIR_CONDITIONING = 'RequestType1c',
  DATA_PROCESSING = 'RequestType1d',
  TECHNICNAL_FAULT = 'RequestType1e',
  CONTSTRUCTION_WORKS = 'RequestType1f',
  CONTROL_REQUEST = 'RequestType2',
  GENERAL_SERVICE_REQUEST = 'RequestType3',
  DATA__DOCUMENT_REQUEST = 'RequestType3a',
  USER_EDUCATION_REQUEST = 'RequestType3b',
  SUPPORT_SERVICE_REQUEST = 'RequestType3c',
  NEW_HARDWARE_REQUEST = 'RequestType3d',
  INSTALLATION_REQUEST = 'RequestType4',
  ALARM_REQUEST = 'RequestType5',
}

export enum PriorityEnum {
  LOW = 'Priority1',
  MEDIUM = 'Priority2',
  HIGH = 'Priority3',
  EMERGENCY = 'Priority4',
}

export enum ComponentEnum {
  DEVICE = 'device',
  LOCATION = 'location',
}

export class FacilityObject {
  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  id: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  labels: string[];
}

export class CreateSiemensFaultTaskDto {

  @ApiProperty()
  @IsNumber()
  pointSystemId: number;

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  relEventID: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  username?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  name?: string;

 
  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  description: string;

  @ApiProperty()
  @IsOptional()
  @IsEnum(RequestTypeEnum)
  requestType?: RequestTypeEnum = RequestTypeEnum.GENERAL_SERVICE_REQUEST;

  @ApiProperty()
  @IsOptional()
  @IsEnum(WoCategoryEnum)
  woCategory?: WoCategoryEnum = WoCategoryEnum.OTHER;

  @ApiProperty()
  @IsOptional()
  @IsEnum(PriorityEnum)
  priority?: PriorityEnum = PriorityEnum.MEDIUM;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  appointmentDate?: string; // = moment().add(1, 'day').toISOString(true);

  @ApiProperty()
  @IsEnum(WoCreationTypeEnum)
  workOrderCreationType: WoCreationTypeEnum = WoCreationTypeEnum.AUTOMATIC;


  @ApiProperty()
  @IsArray()
  @IsOptional()
  requestedComponents?: string[]; //manual create workorder için null gelebildiği için optional yapıldı. otomatik oluşturulan workorderlarda bu alan dolu gelecektir.

  @ApiProperty()
  @IsArray()
  requestedLocations: string[];

  @ApiProperty()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  eventID: string;

  @ApiProperty()
  @IsNotEmptyWithI18nMessage(i18nValidationMessageEnum.NOT_FOUND)
  eventTime: string;

  @ApiProperty()
  @MaxLength(50)
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  eventCategory: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointDiscipline?: string = '';

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointSubDiscipline?: string = '';

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointType?: string = '';

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointSubType?: string = '';

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointSystemName?: string;
  
  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointName?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointDescription?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointProperty?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointValue?: string;    //manual create workorder için null gelebildiği için optional

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  pointPath?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  labelDpIdentifier?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  operatorNote?: string;

  @ApiProperty()
  @IsOptional()
  @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  eventCause?: string;

}

export class WoIdDto {

  @ApiProperty()
  @IsString()
  woId: string;
}
export class WoIdStatuDto {

  @ApiProperty()
  @IsString()
  workOrderStatus: string;

  @ApiProperty()
  @IsString()
  woId: string;
}
export class AlertStatusDto {


  @ApiProperty()
  @IsNumber()
  pointSystemId: number;

  @ApiProperty()
  @IsString()
  relEventID: string;
}


export class AlertClearDto {

  @ApiProperty()
  @IsString()
  relEventID: string;
  
  @ApiProperty()
  @IsBoolean()
  isAlertActive: boolean;

  // @ApiProperty()
  // @IsString()
  // eventID: string;

  // @ApiProperty()
  // @IsNumber()
  // pointSystemId: number;


}

export class WoUpdateStatusDto {
  @ApiProperty()
  @IsString()
  workOrderStatus: string;

  @ApiProperty()
  @IsString()
  woId: string;

  // @ApiProperty()
  // @IsNumber()
  // pointSystemId: number;

  // @ApiProperty()
  // @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
  // relEventID: string;
}

export class ComponentSuppressionDto {

  @ApiProperty()
  @IsEnum(ComponentEnum)
  componentType: ComponentEnum = ComponentEnum.DEVICE;
  
  @ApiProperty()
  @IsNumber()
  componentId: number;

  @ApiProperty()
  @IsBoolean()
  cmd: boolean = true;

  @ApiProperty()
  @IsString()
  key: string;

  @ApiProperty()
  @IsBoolean()
  start: boolean;
}
