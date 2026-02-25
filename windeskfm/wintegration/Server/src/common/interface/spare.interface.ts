import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from '../commonDto/pagination.dto';

export interface SpareInterface<T> {
  update(id: string, data: T | any, header): any;
  create(data: T | any, header): any;
  findOneByRealm(typeId: number, header, neo4jQuery): any;
  findOneByRealmTotalCount(typeId: number, header): any;
  findWithSearchString(typeId: number, header, neo4jQuery: PaginationParams, searchString: string): any;
  findWithSearchStringWithSearchedStringTotalCount(
    typeId: number,
    header,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringTotalCount(typeId: number, header, searchString: string): any;
  findWithSearchStringByColumn(
    typeId: number,
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  findWithSearchStringByColumnWithSearchedStringTotalCount(
    typeId: number,
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringByColumnTotalCount(
    typeId: number,
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  delete(id: string, header): any;
  findOneNodeById(id: string, header): any;
  getSpareRelationArray(header);
  findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  findNodesWithOrderByAdvancedSearch(relationsPropsArray, searchedStringTotalCount, neo4jQuery, header);
  getComponentsExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface);
  createComponent(file: Express.Multer.File, header: MainHeaderInterface, buildingKey: string);
}
