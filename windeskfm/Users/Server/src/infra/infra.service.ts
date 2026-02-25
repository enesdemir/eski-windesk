import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { InfraInterface } from 'src/common/interface/infra.interface';

@Injectable()
export class InfraService {
  constructor(
    @Inject(RepositoryEnums.INFRA)
    private readonly infraRepository: InfraInterface,
  ) {}


  createConstraints() {
    return this.infraRepository.createConstraints();
  }


  create() {
    return this.infraRepository.create();
  }


  importClassificationFromExcel(file: Express.Multer.File, language: string) {
    return this.infraRepository.importClassificationFromExcel(file, language);
  }


  createConstraints1() {
    return this.infraRepository.createConstraints1();
  }


  create1() {
    return this.infraRepository.create1();
  }
}
