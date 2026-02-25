import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Length } from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage, LengthWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { LabelDto } from './label.dto';


/**
 * Create File Dto
 */
export class UserMainWareHouseDto {

    @ApiProperty()
    @IsNotEmpty()
    wareHouseType: string;   // user, other  or any type

    @ApiProperty()
    @IsNotEmpty()
    wareHouseId: string;    // for user warehouse -> user id,  for other warehouse ware house id

    @ApiProperty()
    @IsNotEmpty()
    taskId: string;    // task that caused  add/deduct from user or warehouse

    @ApiProperty()
    @IsOptional()
    add : any[];    // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]  

    @ApiProperty()
    @IsOptional()
    deducted : any[];  // consist of   [{id:1,amount:2}, {id:5,amount:8} ... ]  

    @ApiProperty()
    @IsNotEmpty()
    materialType: string;    // Spare, Resource
} 