import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { CreateFacilityDto } from './dtos/create.facility.dto';
import { UpdateFacilityDto } from './dtos/update.facility.dto';
import { Facility } from './entities/facility.entity';
import { BaseInterfaceRepository } from 'src/common/interface/base.facility.interface';

@Injectable()
export class FacilityService {
  constructor(
    @Inject(RepositoryEnums.FACILITY)
    private readonly facilityRepository: BaseInterfaceRepository<Facility>,
  ) {}

  findOneByRealm(realm: string): Promise<Facility> {
    return this.facilityRepository.findOneByRealm(realm);
  }

  create(createFacilityDto: CreateFacilityDto): Promise<Facility> {
    return this.facilityRepository.create(createFacilityDto);
  }

  update(id: string, label: string[], updateFacilityDto: UpdateFacilityDto) {
    return this.facilityRepository.update(id, label, updateFacilityDto);
  }

  getFacilityTimeZonesByRealm(header) {
    return this.facilityRepository.getFacilityTimeZonesByRealm(header);
  }
}
