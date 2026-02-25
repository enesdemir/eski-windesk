import { PaginationParams, SearchParams } from "src/common/dto/pagination.query";
import { ApiPropertyOptional, ApiProperty} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

import {ValidateNested} from 'class-validator';
import { Type } from 'class-transformer';
import { SpareFilterColumns } from "../enum/spare.filter.columns.enum";


export class SearchParamsFiltersPagination extends SearchParams {

    // /**
    //  * filter column
    //  */
    @ApiPropertyOptional({ enum: SpareFilterColumns })
    @IsOptional()
    @IsString()
    // filterColumn: SpareFilterColumns = SpareFilterColumns.TYPE
    filterColumn: string = 'type';
    // /**
    //  * filter column ids
    //  */
    @ApiPropertyOptional()
    @IsOptional()
    filterColumnIds: number[]

    @ApiProperty({type: PaginationParams})
    @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
    @Type(() => PaginationParams)
    paginationParams: PaginationParams;
  }
  