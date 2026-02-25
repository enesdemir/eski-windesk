import { Inject, Injectable } from '@nestjs/common';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkFlowInterface } from 'src/common/interface/workflow.interface';

import { CreateAssetResourcesArray } from '../dto/create.asset.resources.dto';
import { ResourcesInterface } from 'src/common/interface/resources.interface';
import { ResourcesOgmInterface } from 'src/common/interface/resources.ogm.interface';

@Injectable()
export class ResourcesService {
  constructor(
    @Inject(RepositoryEnums.RESOURCES)
    private readonly workflowRepository: ResourcesInterface<any>,
    
    @Inject(RepositoryEnums.RESOURCES_OGM)
    private readonly resourcesOgmRepository:ResourcesOgmInterface<any>,
  ) {}

  async createAssetResource(createTypeResourceDto: CreateAssetResourcesArray, header) {
    return await this.workflowRepository.createAssetResource(createTypeResourceDto, header);
  }

  async getAssetResource(getTypeResourcesDto, neo4jQuery, header) {
    return await this.workflowRepository.getAssetResource(getTypeResourcesDto, neo4jQuery, header);
  }

  async createStructureResource(createStructureResourcesArray, header) {
    return await this.workflowRepository.createStructureResource(createStructureResourcesArray, header);
  }

  async getStructureResource(getStructureResourcesDto, neo4jQuery, header) {
    return await this.workflowRepository.getStructureResource(getStructureResourcesDto, neo4jQuery, header);
  }

  async getParentResourceStructure(getStructureResourcesDto, neo4jQuery, header) {
    return await this.workflowRepository.getParentResourceStructure(getStructureResourcesDto, neo4jQuery, header);
  }

  async getParentResourceAsset(getAssetResourcesDto, neo4jQuery, header) {
    return await this.workflowRepository.getParentResourceAsset(getAssetResourcesDto, neo4jQuery, header);
  }

  async deleteAssetResource(deleteAssetResourcesDto, header) {
    return await this.workflowRepository.deleteAssetResource(deleteAssetResourcesDto, header);
  }

  async deleteStructureResource(deleteStructureResourcesDto, header) {
    return await this.workflowRepository.deleteStructureResource(deleteStructureResourcesDto, header);
  }

  findAssetWithSearchString(header, searchDto, neo4jQuery, searchString) {
    return this.workflowRepository.findAssetWithSearchString(header, searchDto, neo4jQuery, searchString);
  }

  findAssetWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType, searchDto) {
    return this.workflowRepository.findAssetWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchDto,
    );
  }

  findStructureWithSearchString(header, searchDto, neo4jQuery, searchString) {
    return this.workflowRepository.findStructureWithSearchString(header, searchDto, neo4jQuery, searchString);
  }

  findStructureWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
    searchDto,
  ) {
    return this.workflowRepository.findStructureWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchDto,
    );
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.workflowRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.workflowRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.workflowRepository.findWithSearchStringWithSearchedStringTotalCount(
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
    return this.workflowRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.workflowRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async addRequestTypeToWorkSpaceResources(idCodeArrayInput, header) {

    return await this.resourcesOgmRepository.addRequestTypeToWorkSpaceResources(idCodeArrayInput, header);

  };

  async deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput, header) {

    return await this.resourcesOgmRepository.deleteRequestTypeFromWorkSpaceResources(idCodeArrayInput, header);

  };
}
