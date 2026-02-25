import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { CreateTypesDto, TypeGetDto } from 'src/types/dto/create.types.dto';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { PaginationParams } from '../commonDto/pagination.dto';
import { GeciciInterface } from './gecici.interface';
import { VirtualNodeDto } from 'src/types/dto/virtual.node.dto';
import { GetRelatedNodesArgs, GetRelatedNodesBatchArgs, RelatedNodesData } from 'src/types/types/types.respository';

export interface TypeInterface<T> extends GeciciInterface<T> {
  findOneByRealm(superset, header, neo4jQuery): any;
  findOneByRealmTotalCount(superSet, header): any;
  findWithSearchString(superSet, header, neo4jQuery: PaginationParams, searchString: string): any;
  findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString);
  findWithSearchStringByColumnLimitedById(searchDto, header, neo4jQuery, searchColumn, searchString, searchType);
  findWithSearchStringWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringTotalCount(superSet, header, searchString: string): any;
  findWithSearchStringByColumn(
    superSet,
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ): any;
  findWithSearchStringByColumnWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ): any;
  findWithSearchStringByColumnTotalCount(
    superSet,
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
  multipleGet(data: TypeGetDto, header);
  getExternalNodeById(id: string, header): any;
  getVirtualNodeForWintegration(data: VirtualNodeDto, header);
  getRelatedNodes({
    sourceNodeId,
    sourceNodeLabels,
    targetNodeLabels,
    relationLabel,
  }: GetRelatedNodesArgs): Promise<RelatedNodesData[]>;
  getRelatedNodesBatch({
    sourceNodeIds,
    sourceNodeLabels,
    targetNodeLabels,
    relationLabel,
    userLanguage,
  }: GetRelatedNodesBatchArgs): Promise<Map<string, any[]>>;
  typeExample(createTypesDto: CreateTypesDto, header);
}
