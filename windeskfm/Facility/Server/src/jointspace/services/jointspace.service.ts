import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { JointSpaceAndZoneInterface } from 'src/common/interface/joint.space.zone.interface';
import { CreateJointSpaceDto } from '../dto/create.jointspace.dto';
import { UpdateJointSpaceDto } from '../dto/update.jointspace.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';

@Injectable()
export class JointSpaceService {
  constructor(
    @Inject(RepositoryEnums.JOINT_SPACE)
    private readonly jointSpaceRepository: JointSpaceAndZoneInterface<any>,
  ) {}

  async create(createJointSpaceDto: object, realm: string, language: string,authorization,files:any) {
    return await this.jointSpaceRepository.create(createJointSpaceDto, realm, language,authorization,files);
  }

  update(key, updateFacilityStructureDto: object, realm: string, language: string,authorization,files:any) {
    return this.jointSpaceRepository.update(key, updateFacilityStructureDto, realm, language,authorization,files);
  }

  async findOneNode(key: string, realm: string, language: string) {
    return await this.jointSpaceRepository.findOneNodeByKey(key, realm, language);
  }

  remove(id: string, realm: string, language: string) {
    return this.jointSpaceRepository.delete(id, realm, language);
  }

  findOne(key: string, realm: string, language: string) {
    return this.jointSpaceRepository.findOneByRealm(key, realm, language);
  }

  async structureSearchString(structureSearchString: string, neo4jQuery: PaginationParams, header) {
    return await this.jointSpaceRepository.findWithSearchString(structureSearchString, neo4jQuery, header);
  }
}
