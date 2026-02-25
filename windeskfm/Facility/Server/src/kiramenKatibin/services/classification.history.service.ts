import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { BaseHistoryRepositoryInterface } from '@signumtte/ifmcommon';

import { CreateClassificationHistoryDto } from '../dtos/create.classification.history.dto';
import { ClassificationHistory } from '../entities/classification.history.entity';

@Injectable()
export class ClassificationHistoryService {
  constructor(
    @Inject(RepositoryEnums.CLASSIFICATION_HISTORY)
    private readonly classificationHistoryRepository: BaseHistoryRepositoryInterface<ClassificationHistory>,
  ) {}

  async create(createFacilityHistoryDto: CreateClassificationHistoryDto) {
    return await this.classificationHistoryRepository.create(createFacilityHistoryDto);
  }


  async findAll(query) {
    return await this.classificationHistoryRepository.findAll(query);
  }


  async findOne(id: string) {
    return await this.classificationHistoryRepository.findOneById(id);
  }
}
