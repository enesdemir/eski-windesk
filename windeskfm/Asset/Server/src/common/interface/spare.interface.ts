import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { CreateSpareInput, SpareAddToWareHouseInput } from 'src/graphql/gql-types';
import { SpareDeleteDto, SpareGetDto } from 'src/spare/dto/create.spare.dto';
import { SpareUpdateDto } from 'src/spare/dto/update.spare.component.dto';
import { PaginationParams } from '../commonDto/pagination.dto';
import { CancelMaterialReservedDto } from 'src/spare/dto/cancel.materials.reserved';

export interface SpareInterface<T> {
  update(id: string, data: T | any, header, files?: any): any;
  create(data: T | any, header, files?: any): any;
  multiCreate(data: T | any, header): any;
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
  findOneNodeById(id: string, header): any;
  getSpareRelationArray(header);
  getSpareByKey(key, header);
  findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  findNodesWithOrderByAdvancedSearch(relationsPropsArray, searchedStringTotalCount, neo4jQuery, header);
  getSparesExcel(res, body: ExportExcelDtoForType, header);
  addSpareWithCobie(file: Express.Multer.File, header: MainHeaderInterface);
  multipleDelete(idArray: SpareDeleteDto, header);
  multipleGet(data: SpareGetDto, header);
  multipleUpdate(data: SpareUpdateDto, header);
  spareAddToWareHouse(id: string, spareAddToWareHouseInput: SpareAddToWareHouseInput, header);
  updateSpareCount(_id: string, amount: string, header);
  spareExample(createSpareDto: T | any, header);
  getTypeOfSpare(spareId: number, header: any);
  getMeasurmentUnitOfSpare(typeId: number, header: any);
  checkVirtualAndFindSpare(spareId: string, header: any);
  cancelSparesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers);
}
