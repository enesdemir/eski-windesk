import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { CreateWareHouseDto } from 'src/warehouse/dto/create-warehouse.dto';
import { FacilityPropsDto } from 'src/warehouse/dto/create.relation.dto';
import { WareHouseGetByLabelDto, WareHouseGetDto } from 'src/warehouse/dto/get-multiple-warehouse.dto';
import {
  RollBackDeliveredOfResourceDto,
  RollBackDeliveredOfSpareDto,
  UpdateWareHouseDto,
  UpdateWareHouseMaterialDto,
  UpdateWareHouseReservedDeliveredMaterialDto1,
  UpdateWareHouseReservedDeliveredMaterialDto1ForResource,
} from 'src/warehouse/dto/update-warehouse.dto';
import { PaginationParams, SearchPaginationParams, SearchPaginationParamsDto } from '../dto/pagination.query';
import { DeleteNodeArgs, GetRelatedNodesArgs, RelatedNodesData } from 'src/warehouse/types/warehouse.respository';
import { UpdateWareHouseInput } from 'src/graphql/gql-types';
import { CancelMaterialReservedDto } from 'src/warehouse/dto/cancel.materials.reserved';

export interface ContactInterface<T> {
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
  addContacts(file: Express.Multer.File, header: MainHeaderInterface);
  getContactByRealmAndByLanguage(res, header: UserInformationInterface);
  getPropsOfContact(email: string, header: MainHeaderInterface);
  getPropsOfContactById(id: string, header);
  contactExample(createContactDto: T | any, header);
}

export interface WareHouseInterface<T> {
  findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;

  findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;

  findOneNodeById(id: string, header): any;
  findAllWareHouses(header): any;

  multiFindWithSearchStringByColumn(header, searchPaginationParamsDto: SearchPaginationParamsDto): any;

  create(createWareHouseDto: CreateWareHouseDto, header);

  update(id: string, updateWareHouseDto: UpdateWareHouseDto, header);

  addWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header);

  updateWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header);

  getWareHousesByUserReferenceId(referenceId: string, neo4jQuery: PaginationParams, header);
  findOneByRealm(header, neo4jQuery: PaginationParams);

  multipleGet(data: WareHouseGetDto, header);

  getAllMaterialsOfWareHouse(id: string, header);

  getAllHistoryOfMaterial(id: string, wareHouseId: string, header);

  //getAllMaterialsOfWareHouseByLabel(data:WareHouseGetByLabelDto, header);

  getAllMaterialsOfWareHouseByLabel(data: WareHouseGetByLabelDto, neo4jQuery: PaginationParams, header);
  getAllMaterialsOfWareHouseWithPagination(id: string, neo4jQuery: PaginationParams, header);

  getAllMaterialsOfWareHouseWithPaginationTotalCount(id: string, header);

  findMaterialsWithSearchString(header, wareHouseId: string, neo4jQuery: PaginationParams, searchString);

  findMaterialsWithSearchStringTotalCount(header, wareHouseId: string, searchString: string);

  getAllWareHouseNodesByRealm(header);

  gqlCreate(createWareHouseInput: any, headers);

  gqlUpdate(updateWareHouseInput: UpdateWareHouseInput, header);

  delete(deleteNodeArgs: DeleteNodeArgs, header);

  updateWareHouseMaterial(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header);

  getRelatedNodes(getRelatedNodesArgs: GetRelatedNodesArgs): Promise<RelatedNodesData[]>;

  getWareHousesBySpareReferenceId(referenceId: string, header);

  getWareHouseSpare(wareHouseId: string, spareId: string, realm: string);

  addUpdateDeliveredSpareOfRelation(
    updateWareHouseReservedDeliveredMaterialDto1: UpdateWareHouseReservedDeliveredMaterialDto1,
  );

  rollBackDeliveredOfSpare(rollBackDeliveredOfSpareDto: RollBackDeliveredOfSpareDto, realm);

  getWareHouseLocation(wareHouseId, headers);

  updateWareHouseMaterialForResource(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header);
  rollBackDeliveredOfResource(rollBackDeliveredOfResourceDto: RollBackDeliveredOfResourceDto, realm);
  addUpdateDeliveredResourceOfRelation(
    updateWareHouseReservedDeliveredMaterialDto1: UpdateWareHouseReservedDeliveredMaterialDto1ForResource,
  );
  rollBackDeliveredOfResource(rollBackDeliveredOfResourceDto: RollBackDeliveredOfResourceDto, realm);
  getWareHousesByResourceReferenceId(referenceId: string, header);
  getWareHouseResource(wareHouseId: string, resourceId: string, realm: string);

  cancelSparesOrResoucesReservedInWarehousesBasedOnATask(dto: CancelMaterialReservedDto, headers);
}

export interface FloorPlanInterface<T> {
  createMappedSpace(createMappedSpaceInput: any, header);
  deleteMappedSpace(deleteMappedSpaceInput: any, header);
}
