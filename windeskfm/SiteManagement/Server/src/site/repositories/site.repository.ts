import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { SiteModelClass } from '../model/site.model';
import { CreateSiteInput } from 'src/graphql/gql-types';
import { SortDirection } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { HttpService } from '@nestjs/axios';
import axios from 'axios';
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
export class SiteRepository extends SiteModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async createSite(data: CreateSiteInput, authorization: any) {
    try {
      let lastSiteData = await this.SiteModel.find({
        options: {
          limit: 1,
          sort: [
            {
              createdAt: SortDirection.Desc,
            },
          ],
        },
      });

      let lastSiteBankNumber = 0;
      if (lastSiteData && lastSiteData.length !== 0) {
        lastSiteBankNumber = lastSiteData[0]?.siteBankNumber != null ? lastSiteData[0].siteBankNumber + 1 : 0;
      }
      let newSite = {
        input: [
          {
            name: data.name,
            siteBankNumber: lastSiteBankNumber,
            workSpace: {
              connectOrCreate: [
                {
                  where: {
                    node: {
                      referenceId: data.referenceId,
                    },
                  },
                  onCreate: {
                    node: {
                      referenceId: data.referenceId,
                      canDelete: data.canDelete,
                      isDeleted: data.isDeleted,
                    },
                  },
                },
              ],
            },
          },
        ],
      };
      return await this.SiteModel.create(newSite);
    } catch (error) {
      console.error('Error2222 ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async connectSiteWithSpace(siteDto: SiteDto) {
    try {
      if (!siteDto || !siteDto.siteId || !siteDto.spaceReferenceId) {
        throw {
          errors: {
            message: 'Invalid siteId or spaceReferenceId provided',
            success: false,
            statusCode: 400,
          },
        };
      }
      return await this.SiteModel.update({
        where: {
          uid: siteDto.siteId,
        },
        update: {
          space: [
            {
              connectOrCreate: [
                {
                  where: {
                    node: {
                      referenceId: siteDto.spaceReferenceId,
                    },
                  },
                  onCreate: {
                    node: {
                      referenceId: siteDto.spaceReferenceId,
                      code: siteDto.spaceCode,
                      name: siteDto.spaceName,
                      description: siteDto.spaceDescription,
                      netArea: siteDto.netArea,
                      key: siteDto.spaceKey,
                      category: siteDto.spaceCategory,
                      architecturalCode: siteDto.architecturalCode,
                      architecturalName: siteDto.architecturalName,
                    },
                  },
                },
              ],
            },
          ],
        },
      }).then((result) => {
        console.log('Site connected with space successfully', result);
        return result;
      });
    } catch (error) {
      console.error('Error2222 ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async getSiteByWsId(workspaceId: string) {
    try {
      if (!workspaceId) {
        return {
          errors: {
            message: 'workspaceId CANNOT be null',
            success: false,
            statusCode: 400,
          },
        };
      }
      return await this.SiteModel.find({
        selectionSet: `{
            uid
            name
          }`,
        where: {
          workSpace_SOME: {
            referenceId: workspaceId,
          },
        },
      }).then((result) => {
        console.log('Site connected with space successfully', result);
        return result;
      });
    } catch (error) {
      console.error('Error 222', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
}
