import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { otherNodesObjProps } from '@signumtte/sgnm-neo4j/dist/constant/pagination.object.type';
import { PaginationParams } from '../commonDto/pagination.dto';

export interface ComponentInterface<T> {
  update(id: string, data: T | any, header): any;
  create(data: T | any, header): any;
  findOneByRealm(header, neo4jQuery): any;
  findOneByRealmTotalCount(header): any;
  findWithSearchString(header, neo4jQuery: PaginationParams, searchString: string): any;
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
  delete(id: string, header): any;
  findOneNodeByKey(key: string, header): any;
  findOneNodeById(id: string, header): any;
  getComponentRelationArray(header);
  findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  findNodesWithOrderByAdvancedSearch(relationsPropsArray, searchedStringTotalCount, neo4jQuery, header);

  getComponentsExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface);
  createComponent(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string);
}
