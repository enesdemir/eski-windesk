import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WintegrationOrganizationInterface } from 'src/common/interface/wintegration.organization.interface';


@Injectable()
export class OrganizationService {
  constructor(
    @Inject(RepositoryEnums.ORGANIZATION)
    private readonly organizationRepository: WintegrationOrganizationInterface<any>,
  ) {}

  createClassifications(header) {
    return this.organizationRepository.createClassifications(header);
  }
 
}
