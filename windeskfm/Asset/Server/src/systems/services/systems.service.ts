import { Inject, Injectable } from '@nestjs/common';
import { ExportExcelDtoForSystem } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { SystemsInterface } from 'src/common/interface/systems.interface';
import { SystemGetDto } from '../dto/get-multiple-system.dto';
import { NewSystem } from '../dto/new.system.dto';
import { SystemsDto } from '../dto/systems.dto';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

@Injectable()
export class SystemsService {
  constructor(
    @Inject(RepositoryEnums.SYSTEMS)
    private readonly systemsRepository: SystemsInterface<any>,
  ) {}
  async create(systemsDto: SystemsDto, header) {
    return await this.systemsRepository.create(systemsDto, header);
  }

  findOne(header) {
    return this.systemsRepository.findRootByRealm(header);
  }

  update(id: string, systemsDto: SystemsDto, header, files?: any) {
    return this.systemsRepository.update(id, systemsDto, header, files);
  }

  remove(id: string, header) {
    return this.systemsRepository.delete(id, header);
  }
  findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString) {
    return this.systemsRepository.findWithLimitedIdSearchString(header, searchIdDto, neo4jQuery, searchString);
  }
  findWithSearchStringByColumnLimitedById(
    searchDto,
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType,
  ) {
    return this.systemsRepository.findWithSearchStringByColumnLimitedById(
      searchDto,
      header,
      neo4jQuery,
      searchColumn,
      searchString,
      searchType,
    );
  }

  async findOneNode(key: string, header) {
    return await this.systemsRepository.findByKey(key, header);
  }

  async findOneNodeById(id: string, header) {
    return await this.systemsRepository.findOneNodeById(id, header);
  }

  async findTypesIncludedBySystem(key: string, header, neo4jQuery: PaginationParams) {
    return await this.systemsRepository.findTypesIncludedBySystem(key, header, neo4jQuery);
  }

  async getSystemsExcel(res, body: ExportExcelDtoForSystem, header: UserInformationInterface) {
    return await this.systemsRepository.getSystemsExcel(res, body, header);
  }

  async addSystemWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    return await this.systemsRepository.addSystemWithCobie(file, header);
  }

  async createNew(data: NewSystem, header: MainHeaderInterfaceWithToken, files?: any) {
    return await this.systemsRepository.createNew(data, header, files);
  }

  async multipleGet(data: SystemGetDto, header) {
    return await this.systemsRepository.multipleGet(data, header);
  }
}
