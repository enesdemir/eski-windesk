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

  createOrganizationNodes(realm) {
    return this.infraRepository.createOrganizationNodes(realm);
  }


  createConstraints1() {
    return this.infraRepository.createConstraints1();
  }


  create1(header) {
    return this.infraRepository.create1(header)
  }

  createOrganizationNodes1(realm) {
    return this.infraRepository.createOrganizationNodes1(realm);
  }

}
