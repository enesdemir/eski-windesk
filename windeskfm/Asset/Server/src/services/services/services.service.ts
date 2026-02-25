import { Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { GeciciInterface } from 'src/common/interface/gecici.interface';
import { TypeInterface } from 'src/common/interface/type.interface';
import { CreateServiceDto, TypeGetDto } from '../dto/create.services.dto';
import { UpdateServiceDto } from '../dto/update.services.dto';
import { ServiceInterface } from 'src/common/interface/service.interface';

@Injectable()
export class ServicesService {
  constructor(
    @Inject(RepositoryEnums.SERVICES)
    private readonly servicesRepository: ServiceInterface<any>,
  ) {}

  async create(createServiceDto: CreateServiceDto, header, files?: any) {
    return await this.servicesRepository.create(createServiceDto, header, files);
  }

  findOne(header, neo4jQuery) {
    return this.servicesRepository.findOneByRealm(header, neo4jQuery);
  }

  update(id: string, updateServiceDto: UpdateServiceDto, header, files?: any) {
    return this.servicesRepository.update(id, updateServiceDto, header, files);
  }

  remove(id: string, header) {
    return this.servicesRepository.delete(id, header);
  }

  async findOneNode(key: string, header) {
    return await this.servicesRepository.findByKey(key, header);
  }

  async findOneNodeById(id: string, header) {
    return await this.servicesRepository.findOneNodeById(id, header);
  }

  findNodesByRealm(header, neo4jQuery) {
    return this.servicesRepository.findOneByRealm(header, neo4jQuery);
  }

  findNodesTotalCount(header) {
    return this.servicesRepository.findOneByRealmTotalCount(header);
  }

  findWithSearchString(header, neo4jQuery, searchString) {
    return this.servicesRepository.findWithSearchString(header, neo4jQuery, searchString);
  }

  findWithSearchStringTotalCount(header, searchString) {
    return this.servicesRepository.findWithSearchStringTotalCount(header, searchString);
  }

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.servicesRepository.findWithSearchStringByColumn(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  findWithSearchStringWithSearchedStringTotalCount(header, neo4jQuery, searchString, searchedStringTotalCount) {
    return this.servicesRepository.findWithSearchStringWithSearchedStringTotalCount(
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
    return this.servicesRepository.findWithSearchStringByColumnWithSearchedStringTotalCount(
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
      searchedStringTotalCount,
    );
  }

  findWithSearchStringByColumnTotalCount(header, searchColumn, searchString, searchType: SearchType) {
    return this.servicesRepository.findWithSearchStringByColumnTotalCount(
      header,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async multipleGet(data: TypeGetDto, header) {
    return await this.servicesRepository.multipleGet(data, header);
  }

  async getExternalNodeById(id: string, header) {
    return await this.servicesRepository.getExternalNodeById(id, header);
  }
}
