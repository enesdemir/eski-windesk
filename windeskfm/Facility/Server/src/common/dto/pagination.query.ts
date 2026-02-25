import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

/**
 * Common Pagination DTO for all  APIs
 */
export class PaginationParams {
  /**
   * Page number
   */
  @ApiProperty()
  @IsOptional()
  page: number = 1;

  /**
   * Skip number(how many items)
   */
  skip: number = 0;

  /**
   * Limit number(how many items per page)
   */
  @ApiProperty()
  @IsOptional()
  limit: number = 200;

  /**
   * Order by(asc or desc)
   */
  @ApiPropertyOptional({ enum: AscendingEnum })
  @IsOptional()
  @IsString()
  orderBy: AscendingEnum = AscendingEnum.ASCENDING;

  /**
   * Order by Column(for example: createdAt)
   */
  @ApiPropertyOptional()
  @IsOptional()
  orderByColumn?: string[];
}

/**
 * Common Pagination DTO for all  APIs
 */
export class SearchParams {
  /**
   * Which column u wanna search
   */
  @ApiPropertyOptional()
  @IsString()
  searchColumn: string;

  /**
   * Which string u wanna search
   */
  @ApiPropertyOptional()
  @IsString()
  searchString: string;

  /**
   * Order by(asc or desc)
   */
  @ApiPropertyOptional({ enum: SearchType })
  @IsOptional()
  @IsString()
  searchType: SearchType = SearchType.CONTAINS;
}

export class SearchPaginationParams {
  @ApiProperty({ type: PaginationParams })
  @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
  @Type(() => PaginationParams)
  neo4jQuery: PaginationParams;

  @ApiProperty({ type: SearchParams })
  @ValidateNested({ each: true }) //dto gibi farklı tipler içerdiği için (swagger)
  @Type(() => SearchParams)
  searchParams: SearchParams;
}

export class SearchPaginationParamsDto {
  @ApiProperty({
    isArray: true,
    type: SearchPaginationParams,
  })
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray({ always: true })
  @Type(() => SearchPaginationParams)
  getArray: SearchPaginationParams[];
}
