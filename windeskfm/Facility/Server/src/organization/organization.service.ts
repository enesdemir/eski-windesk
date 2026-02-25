import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { OrganizationRepository } from './organization.repository';
import { CreateOrganizationDto } from './dtos/create.organization.dto';

@Injectable()
export class OrganizationService {
  constructor(
    @Inject(RepositoryEnums.ORGANIZATION)
    private readonly organizationRepository: OrganizationRepository,
  ) {}


  create(createOrganizationDto: CreateOrganizationDto) {
    return this.organizationRepository.create(createOrganizationDto);
  }

  additionalNodes(header) {
    return this.organizationRepository.additionalNodes(header);
  }
  
  additionalNodesTemp(header) {
    return this.organizationRepository.additionalNodesTemp(header);
  }

  spaceIndexing(header: any) {
    return this.organizationRepository.spaceIndexing(header);
  }
}
