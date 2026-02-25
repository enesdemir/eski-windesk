import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { FloorPlanInterface } from 'src/common/interface/modules.with.pagination.interface';
@Injectable()
export class FloorPlanService {
  constructor(
    @Inject(RepositoryEnums.FLOOR_PLAN)
    private readonly floorPlanRepository: FloorPlanInterface<any>,
  ) {}

  
  async createMappedSpace(createMappedSpaceInput: any, header) {
    return await this.floorPlanRepository.createMappedSpace(createMappedSpaceInput, header);
  }

  async deleteMappedSpace(deleteMappedSpaceInput: any, header) {
    return await this.floorPlanRepository.deleteMappedSpace(deleteMappedSpaceInput, header);
  }

}
