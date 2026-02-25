import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { TaskTypeEnum } from 'src/workflow/dto/create.workflow.dto';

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
  skip = 0;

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
  orderBy?: AscendingEnum = AscendingEnum.ASCENDING;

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

export class TaskType1 {
  /**
   * Which string u wanna search
   */
  @ApiProperty()
  workSpaceId: number;

  /**
   * Order by(asc or desc)
   */
  @ApiPropertyOptional({ enum: TaskTypeEnum })
  @IsOptional()
  @IsString()
  taskType: TaskTypeEnum = TaskTypeEnum.ALL;
}
