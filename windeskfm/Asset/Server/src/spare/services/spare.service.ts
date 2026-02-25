import { Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import { MainHeaderInterface, UserInformationInterface } from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { Spare } from 'src/spare/entities/spare.entity';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SpareInterface } from 'src/common/interface/spare.interface';
import { CreateSpareDto, CreateSpareDtoArr, SpareDeleteDto, SpareGetDto } from '../dto/create.spare.dto';
import { SpareUpdateDto, UpdateSpareDto } from '../dto/update.spare.component.dto';
import { CreateSpareInput, SpareAddToWareHouseInput, UpdateSpareInput } from 'src/graphql/gql-types';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';

@Injectable()
export class SpareService {
  constructor(
    @Inject(RepositoryEnums.SPARE)
    private readonly spareRepository: SpareInterface<Spare>,
  ) {}

  //////////////////////////////////////////////; update, create, delete .. ////////////////////////////////
  async createSpare(createSpareInput: any, header, files?: any) {
    return await this.spareRepository.create(createSpareInput, header, files);
  }

  async multicreate(createSpares: any, header) {
    return await this.spareRepository.multiCreate(createSpares, header);
  }

  updateSpare(id: string, updateComponentDtoDto: UpdateSpareDto, header, files?: any) {
    return this.spareRepository.update(id, updateComponentDtoDto, header, files);
  }

  async spareAddToWareHouse(id: string, spareAddToWareHouseInput: SpareAddToWareHouseInput, header) {
    return await this.spareRepository.spareAddToWareHouse(id, spareAddToWareHouseInput, header);
  }

  remove(id: string, header) {
    return this.spareRepository.delete(id, header);
  }

  async multipleDelete(idArray: SpareDeleteDto, header) {
    return await this.spareRepository.multipleDelete(idArray, header);
  }

  async updateSpareCount(_id: string, amount: string, header) {
    return await this.spareRepository.updateSpareCount(_id, amount, header);
  }

  ///////////////////////////////////////////////////////////////////////////////////////////////////

  findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header) {
    return this.spareRepository.findNodesWithAdvancedSearch(relationsPropsArray, neo4jQuery, header);
  }

  findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header) {
    return this.spareRepository.findNodesWithAdvancedSearchTotalCount(relationsPropsArray, header);
  }

  findNodesWithOrderByAdvancedSearch(relationsPropsArray, searchedStringTotalCount, neo4jQuery, header) {
    return this.spareRepository.findNodesWithOrderByAdvancedSearch(
      relationsPropsArray,
      searchedStringTotalCount,
      neo4jQuery,
      header,
    );
  }

  getSpareRelationArray(header) {
    return this.spareRepository.getSpareRelationArray(header);
  }
  getSpareByKey(key, header) {
    return this.spareRepository.getSpareByKey(key, header);
  }

  findNodesByRealm(header, neo4jQuery) {
    return this.spareRepository.findOneByRealm(header, neo4jQuery);
  }

  findNodesTotalCount(header) {
    return this.spareRepository.findOneByRealmTotalCount(header);
  }

  findWithSearchString(header, neo4jQuery, searchString) {
    return this.spareRepository.findWithSearchString(header, neo4jQuery, searchString);
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.spareRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.spareRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.spareRepository.findWithSearchStringWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    searchedStringTotalCount,
  ) {
    return this.spareRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.spareRepository.findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType);
  }

  async findOneNodeById(id: string, header) {
    return await this.spareRepository.findOneNodeById(id, header);
  }

  async getSparesExcel(res, body: ExportExcelDtoForType, header) {
    return await this.spareRepository.getSparesExcel(res, body, header);
  }

  async addSpareWithCobie(file: Express.Multer.File, header: MainHeaderInterface) {
    return await this.spareRepository.addSpareWithCobie(file, header);
  }

  async multipleGet(data: SpareGetDto, header) {
    return await this.spareRepository.multipleGet(data, header);
  }

  async multipleUpdate(data: SpareUpdateDto, header) {
    return await this.spareRepository.multipleUpdate(data, header);
  }

  async spareExample(createSpareDto: any, header) {
    return await this.spareRepository.spareExample(createSpareDto, header);
  }

  async getTypeOfSpare(spareId: number, header) {
    return await this.spareRepository.getTypeOfSpare(spareId, header);
  }

  async getMeasurmentUnitOfSpare(typeId, header) {
    return await this.spareRepository.getMeasurmentUnitOfSpare(typeId, header);
  }

  async checkVirtualAndFindSpare(spareId: string, header) {
    return await this.spareRepository.checkVirtualAndFindSpare(spareId, header);
  }

  async cancelSparesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    return await this.spareRepository.cancelSparesReservedInAssetBasedOnATask(dto, headers);
  }
}
