import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from '../dto/pagination.query';

export interface ResourcesInterface<T> {
  createAssetResource(createWorkFlowDto, header);
  getAssetResource(getTypeResourcesDto, neo4jQuery, header);
  createStructureResource(createStructureResourcesArray, header);
  getStructureResource(getStructureResourcesDto, neo4jQuery, header);
  getParentResourceStructure(getStructureResourcesDto, neo4jQuery, header);
  getParentResourceAsset(getAssetResourcesDto, neo4jQuery, header);
  deleteAssetResource(deleteAssetResourcesDto, header);
  deleteStructureResource(deleteStructureResourcesDto, header);
  findAssetWithSearchString(header, searchDto, neo4jQuery: PaginationParams, searchString: string): any;
  findStructureWithSearchString(header, searchDto, neo4jQuery: PaginationParams, searchString: string): any;
  findAssetWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType, searchDto);
  findStructureWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType, searchDto);
  findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringTotalCount(header, searchString: string): any;
  findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
}
