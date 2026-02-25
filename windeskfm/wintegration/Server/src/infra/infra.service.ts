import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';

import { Span, OtelMethodCounter } from 'nestjs-otel';
import { InfraInterface } from 'src/common/interface/infra.interface';

@Injectable()
export class InfraService {
  constructor(
    @Inject(RepositoryEnums.INFRA)
    private readonly infraRepository: InfraInterface,
  ) {}

  @Span('Infra - createConstraints')
  @OtelMethodCounter()
  createConstraints() {
    return this.infraRepository.createConstraints();
  }

  @Span('Infra - create')
  @OtelMethodCounter()
  create(realm) {
    return this.infraRepository.create(realm);
  }

  @Span('Infra - importClassificationFromExcel')
  @OtelMethodCounter()
  importClassificationFromExcel(file: Express.Multer.File, language: string) {
    return this.infraRepository.importClassificationFromExcel(file, language);
  }
}
