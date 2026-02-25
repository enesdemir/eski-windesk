import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { GeciciInterface } from 'src/common/interface/gecici.interface';
import { ZoneInterface } from 'src/common/interface/zone.interface';
import { CreateZoneDto } from '../dto/create.zone.dto';
import { UpdateZoneDto } from '../dto/update.zone.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';


@Injectable()
export class ZoneService {
  constructor(
    @Inject(RepositoryEnums.ZONE)
    private readonly zoneRepository: ZoneInterface<any>,
  ) {}

  async create(createZoneDto: object, realm: string, language: string,authorization,files) {
    return await this.zoneRepository.create(createZoneDto, realm, language,authorization,files);
  }

  update(key, updateFacilityStructureDto: object, realm: string, language: string,authorization,files) {
    return this.zoneRepository.update(key, updateFacilityStructureDto, realm, language,authorization,files);
  }

  async getOneZoneNode(key: string, realm: string, language: string) {
    //checkObjectIddİsValid(id);
    return await this.zoneRepository.findOneNodeByKey(key, realm, language);
  }

  remove(id: string, realm:string, language: string) {
    return this.zoneRepository.delete(id, realm, language);
  }

  findOneFirstLevel(label: string, realm: string, language: string) {
     return this.zoneRepository.findOneFirstLevelByRealm(label, realm, language);
  }

  findOne(key: string, realm: string, language: string) {
    return this.zoneRepository.findOneByRealm(key, realm, language);
  }

  async addZonesToBuilding( file: Express.Multer.File, realm: string,buildingKey: string,language: string){
    return this.zoneRepository.addZonesToBuilding(file, realm,buildingKey,language);
  }

  async structureSearchString(structureSearchString: string, neo4jQuery: PaginationParams, header) {
    return await this.zoneRepository.findWithSearchString(structureSearchString, neo4jQuery, header);
  }

  async getZonesWithBuilding() {
    return await this.zoneRepository.getZonesWithBuilding();
  }
  
}
