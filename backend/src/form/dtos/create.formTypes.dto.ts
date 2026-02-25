import { ValidateNested, IsArray } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FormElementDto } from './formElement.dto';

import { Type } from 'class-transformer';

export class CreateFormTypesDto {
    @IsArray()
    @ValidateNested({ each: true }) // Applies validation for each element in the array
    @Type(() => FormElementDto)
    elements: FormElementDto[];
}