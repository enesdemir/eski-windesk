import { Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { ResourcesInterface } from 'src/common/interface/resources.interface';
import { TypeInterface } from 'src/common/interface/type.interface';
import { CreateResourceDto, CreateResourceDtoV2, ResourceDeleteDto, ResourceGetDto } from '../dto/create.resource.dto';
import { ResourceUpdateDto, UpdateResourceDto } from '../dto/update.resource.dto';
import { ResourceAddToWareHouseInput } from 'src/graphql/gql-types';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { Resource } from '../entities/resources.entity';

@Injectable()
export class ResourcesService {
  constructor(
    @Inject(RepositoryEnums.RESOURCES)
    private readonly resourcesRepository: ResourcesInterface<Resource>,
  ) {}

  async create(createResourceDto: CreateResourceDto, header, files?: any) {
    return await this.resourcesRepository.create(createResourceDto, header, files);
  }

  findOne(header, neo4jQuery) {
    return this.resourcesRepository.findOneByRealm(header, neo4jQuery);
  }

  update(id: string, updateResourceDto: UpdateResourceDto, header, files?: any) {
    return this.resourcesRepository.update(id, updateResourceDto, header, files);
  }

  remove(id: string, header) {
    return this.resourcesRepository.delete(id, header);
  }

  async findOneNode(key: string, header) {
    return await this.resourcesRepository.findByKey(key, header);
  }

  async findOneNodeById(id: string, header) {
    return await this.resourcesRepository.findOneNodeById(id, header);
  }

  getResourceByKey(key, header) {
    return this.resourcesRepository.getResourceByKey(key, header);
  }
  findNodesByRealm(header, neo4jQuery) {
    return this.resourcesRepository.findOneByRealm(header, neo4jQuery);
  }

  findNodesTotalCount(header) {
    return this.resourcesRepository.findOneByRealmTotalCount(header);
  }

  findWithSearchString(header, neo4jQuery, searchString) {
    return this.resourcesRepository.findWithSearchString(header, neo4jQuery, searchString);
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.resourcesRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.resourcesRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.resourcesRepository.findWithSearchStringWithSearchedStringTotalCount(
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
    return this.resourcesRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.resourcesRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async getResourcesExcel(res, body: ExportExcelDtoForType, header) {
    return await this.resourcesRepository.getResourcesExcel(res, body, header);
  }

  async addResourcesWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    return await this.resourcesRepository.addResourcesWithCobie(file, header);
  }

  async findAllResources(header: MainHeaderInterface) {
    return await this.resourcesRepository.findAllResources(header);
  }

  async multipleCreator(dtoArray: CreateResourceDtoV2[], header: MainHeaderInterface) {
    return await this.resourcesRepository.multipleCreator(dtoArray, header);
  }

  async multipleDelete(idArray: ResourceDeleteDto, header) {
    return await this.resourcesRepository.multipleDelete(idArray, header);
  }

  async multipleGet(data: ResourceGetDto, header) {
    return await this.resourcesRepository.multipleGet(data, header);
  }

  async multipleUpdate(data: ResourceUpdateDto, header) {
    return await this.resourcesRepository.multipleUpdate(data, header);
  }

  async resourceExample(createResourceDto: CreateResourceDto, header) {
    return await this.resourcesRepository.resourceExample(createResourceDto, header);
  }

  async createV2(createResourceDto: CreateResourceDtoV2, header, files?: any) {
    return await this.resourcesRepository.createV2(createResourceDto, header, files);
  }

  async updateResourceCount(_id: string, amount: string, header) {
    return await this.resourcesRepository.updateResourceCount(_id, amount, header);
  }

  async resourceAddToWareHouse(id: string, resourceAddToWareHouseInput: ResourceAddToWareHouseInput, header) {
    return await this.resourcesRepository.resourceAddToWareHouse(id, resourceAddToWareHouseInput, header);
  }

  async getMeasurmentUnitOfResource(typeId, header) {
    return await this.resourcesRepository.getMeasurmentUnitOfResource(typeId, header);
  }

  async getTypeOfResource(resourceId: number, header) {
    return await this.resourcesRepository.getTypeOfResource(resourceId, header);
  }

  async cancelResourcesReservedInAssetBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    return await this.resourcesRepository.cancelResourcesReservedInAssetBasedOnATask(dto, headers);
  }
}
