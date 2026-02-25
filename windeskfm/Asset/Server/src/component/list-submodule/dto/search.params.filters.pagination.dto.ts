import { PaginationParams, SearchParams } from "src/common/dto/pagination.query";
import { ApiPropertyOptional, ApiProperty} from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { ComponentFilterColumns } from "../enum/component.filter.columns.enum";
import {ValidateNested} from 'class-validator';
import { Type } from 'class-transformer';


export class SearchParamsFiltersPagination extends SearchParams {

    // /**
    //  * filter column
    //  */
    @ApiPropertyOptional({ enum: ComponentFilterColumns })
    @IsOptional()
    @IsString()
    // filterColumn: ComponentFilterColumns = ComponentFilterColumns.TYPE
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
  