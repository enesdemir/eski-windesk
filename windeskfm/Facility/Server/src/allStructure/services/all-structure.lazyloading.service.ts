import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { LazyLoadingPathDto } from 'src/common/dto/lazy.loading.path.dto';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { LazyLoadingPathByKeyDto } from 'src/common/dto/lazy.loading.path.key.dto ';
import { FacilityLazyLoadingInterface } from 'src/common/interface/facility.lazyloading.interface';
import { LazyLoadingByKeyDto } from 'src/facility-structures/dto/lazy.loading.dto';
import { AllStructureLazyLoadingRepository } from '../repositories/all-structure.lazyloading.repository';

@Injectable()
export class AllStructureLazyLoadingService {
  constructor(
    @Inject(RepositoryEnums.ALL_FACILITY_STRUCTURE_LAZY_LOADING)
    private readonly facilityStructureRepository: AllStructureLazyLoadingRepository,
  ) {}

  async getPath(lazyLoadingPathDto: LazyLoadingPathDto, header) {
    return await this.facilityStructureRepository.getPath(lazyLoadingPathDto, header);
  }

  async getPathByKey(lazyLoadingPathByKeyDto: LazyLoadingPathByKeyDto, header) {
    return await this.facilityStructureRepository.getPathByKey(lazyLoadingPathByKeyDto, header);
  }

  async getPathById(lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, header) {
    return await this.facilityStructureRepository.getPathById(lazyLoadingPathByIdDto, header);
  }

  async getPathWithJointSpacesById(lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, header) {
    return await this.facilityStructureRepository.getPathWithJointSpacesById(lazyLoadingPathByIdDto, header);
  }

  findRoot(header) {
    return this.facilityStructureRepository.findRootByRealm(header);
  }

  findChildrensByKey(lazyLoadingByKeyDto: LazyLoadingByKeyDto, header) {
    return this.facilityStructureRepository.findChildrensByKey(lazyLoadingByKeyDto, header);
  }
}
