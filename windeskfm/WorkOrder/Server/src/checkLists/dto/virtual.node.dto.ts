import { ApiProperty } from '@nestjs/swagger';
import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';

import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';


export class VirtualNodeDto{

    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    id:string;

    // @ApiProperty({ enum: SuperSet })
    // @IsEnum(SuperSet)
    @ApiProperty()
    @IsStringWithI18nMessage(i18nValidationMessageEnum.IS_STRING)
    label:string;
}