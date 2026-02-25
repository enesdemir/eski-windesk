import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import {
  CreateResourceDto,
  CreateResourceDtoV2,
  ResourceDeleteDto,
  ResourceGetDto,
} from 'src/resources/dto/create.resource.dto';
import { ResourceUpdateDto } from 'src/resources/dto/update.resource.dto';
import { PaginationParams } from '../commonDto/pagination.dto';
import { GeciciInterface } from './gecici.interface';
import { CancelMaterialReservedDto } from 'src/spare/dto/cancel.materials.reserved';

export interface ResourcesInterface<T> extends GeciciInterface<T> {
  getResourceByKey(key, header): any;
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

  getResourcesExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface);
  addResourcesWithCobie(file: Express.Multer.File, header: MainHeaderInterface);
  findOneNodeById(id: string, header): any;
  findAllResources(header: MainHeaderInterface);
  multipleCreator(dtoArray: CreateResourceDtoV2[], header: MainHeaderInterface);
  multipleDelete(idArray: ResourceDeleteDto, header);
  multipleGet(data: ResourceGetDto, header);
  multipleUpdate(data: ResourceUpdateDto, header);
  resourceExample(createResourceDto: CreateResourceDto, header);
  createV2(createResourceDto: CreateResourceDtoV2, header, files?: any);
  updateResourceCount(_id: string, amount: string, header);
  resourceAddToWareHouse(id: string, resourceAddToWareHouseInput: any, header);

  getTypeOfResource(resourceId: number, header: any);
  getMeasurmentUnitOfResource(typeId: number, header: any);
  cancelResourcesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers);
}
