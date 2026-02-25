import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from '../commonDto/pagination.dto';

export interface ListSpareInterface<T> {
  findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    filterColumn: string,
    filterColumnIds: number[],
  ): any;
}
