import { Injectable } from '@nestjs/common';
import { SiteRepository } from '../repositories/site.repository';
import { CreateSiteInput } from 'src/graphql/gql-types';

interface SiteDto {
  siteId: string;
  spaceReferenceId: string;
  spaceCode: string;
  spaceName: string;
  spaceDescription: string;
  spaceKey: string;
  spaceCategory: string;
  architecturalCode: string;
  architecturalName: string;
  netArea: number;
}

@Injectable()
export class SiteService {
  constructor(private readonly siteRepository: SiteRepository) {}

  async connectSiteWithSpace(site: SiteDto) {
    return await this.siteRepository.connectSiteWithSpace(site);
  }
  async getSiteByWsId(workspaceId: string) {
    return await this.siteRepository.getSiteByWsId(workspaceId);
  }
  async createSite(input: CreateSiteInput, authorization: any) {
    return await this.siteRepository.createSite(input, authorization);
  }
}
