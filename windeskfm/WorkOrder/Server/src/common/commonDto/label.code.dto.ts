import { ApiProperty} from '@nestjs/swagger';
import { IsNotEmpty, IsOptional} from 'class-validator';

import { i18nValidationMessageEnum, IsStringWithI18nMessage } from '@signumtte/ifmcommon';
import { IsNotEmptyWithI18nMessage } from '@signumtte/ifmcommon';
import { LabelDto } from './label.dto';
export class LabelCodeDto extends LabelDto{
  
    @ApiProperty()
    @IsOptional()
    code?: string;

    @ApiProperty()
    @IsOptional()
    selectedKey?: string;

    @ApiProperty()
    @IsOptional()
    selectedKeys?: string[];

    @ApiProperty()
    @IsOptional()
    filteredKeys?: string[];

    @ApiProperty()
    @IsOptional()
    taskType?: string;

    @ApiProperty()
    @IsOptional()
    criter?: boolean;
}
