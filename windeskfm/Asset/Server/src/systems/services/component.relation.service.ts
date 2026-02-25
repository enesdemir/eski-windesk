import { Inject, Injectable } from '@nestjs/common';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SystemComponentInterface } from 'src/common/interface/system-component.interface';
import { SystemComponentRelationDto } from '../dto/component.relation.dto';
import { System } from '../entities/systems.entity';

@Injectable()
export class SystemComponentService {
  constructor(
    @Inject(RepositoryEnums.SYSTEM_COMPONENT)
    private readonly systemComponentRepository: SystemComponentInterface<System>,
  ) {}

  async findOneTotalCount(systemId: string, realm: string, language: string) {
    return this.systemComponentRepository.findOneByRealmAndRelationArrayTotalCount(systemId, realm, language);
  }

  async findOneTotalCountByKey(systemKey: string, realm: string, language: string) {
    return this.systemComponentRepository.findOneByRealmAndRelationArrayTotalCountByKey(systemKey, realm, language);
  }

  async findWithSearchString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
  ) {
    return this.systemComponentRepository.findWithSearchStringAndRelationArray(
      systemId,
      realm,
      language,
      neo4jQuery,
      searchString,
    );
  }

  async findWithSearchStringByColumn(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    return this.systemComponentRepository.findWithSearchStringAndRelationArrayByColumn(
      systemId,
      realm,
      language,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async findWithSearchStringOrderSearchedString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    searchedStringTotalCount: number,
  ) {
    return this.systemComponentRepository.findWithSearchStringOrderSearchedStringAndRelationArray(
      systemId,
      realm,
      language,
      neo4jQuery,
      searchString,
      searchedStringTotalCount,
    );
  }

  async findWithSearchStringByColumnOrderSearchedString(
    systemId: string,
    realm: string,
    language: string,
    neo4jQuery: PaginationParams,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
    searchedStringTotalCount: number,
  ) {
    return this.systemComponentRepository.findWithSearchStringByColumnOrderSearchedStringAndRelationArray(
      systemId,
      realm,
      language,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  async findWithSearchStringTotalCount(system_id: string, realm: string, language: string, searchString: string) {
    return this.systemComponentRepository.findWithSearchStringAndRelationArrayTotalCount(
      system_id,
      realm,
      language,
      searchString,
    );
  }

  async findWithSearchStringByColumnTotalCount(
    system_id: string,
    realm: string,
    language: string,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    return this.systemComponentRepository.findWithSearchStringByColumnAndRelationArrayTotalCount(
      system_id,
      realm,
      language,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async create(systemComponentDto: SystemComponentRelationDto, header) {
    return await this.systemComponentRepository.create(systemComponentDto, header);
  }

  async delete(_parent_key: string, _children_keys: string[], header) {
    return await this.systemComponentRepository.delete(_parent_key, _children_keys, header);
  }

  async findComponentsIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    return await this.systemComponentRepository.findComponentsIncludedBySystem(key, header, neo4jQuery);
  }

  async findComponentsAndTypesIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    return await this.systemComponentRepository.findComponentsAndTypesIncludedBySystem(key, header, neo4jQuery);
  }
}
