import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { PaginationParams } from '../commonDto/pagination.dto';
import { GeciciInterface } from './gecici.interface';

export interface TypeInterface<T> extends GeciciInterface<T> {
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

  getTypesExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface);
  addTypeWithCobie(file: Express.Multer.File, header: MainHeaderInterface);
  findOneNodeById(id: string, header): any;
  findAllTypes(header: MainHeaderInterface);
  findAllComponentByTypeId(header: MainHeaderInterface, typeId: string);
}
