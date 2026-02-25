import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { FacilityOperationsInterface } from 'src/common/interface/facility-operations.interface';
import { CreateFacilityOperationDto } from '../dto/create-facility-operation.dto';
import { FinishOperationDto } from '../dto/finish-operation.dto';

@Injectable()
export class FacilityOperationsService {
  constructor(
    @Inject(RepositoryEnums.FACILITY_OPERATIONS)
    private readonly facilityOperationsRepository: FacilityOperationsInterface<any>,
  ) {}

  async create(createFacilityOperationsDto: CreateFacilityOperationDto, header) {
    return await this.facilityOperationsRepository.create(createFacilityOperationsDto, header);
  }

  async finishOperation(finishOperationDto: FinishOperationDto, header) {
    return await this.facilityOperationsRepository.finishOperation(finishOperationDto, header);
  }
}
