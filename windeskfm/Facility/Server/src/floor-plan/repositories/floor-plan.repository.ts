import { HttpException, Inject, Injectable } from '@nestjs/common';

import { FloorPlanInterface } from 'src/common/interface/modules.with.pagination.interface';
import { OgmService } from 'src/ogm/ogm.service';
import { FloorPlanModelClass } from '../model/floor-plan.model';
import * as moment from 'moment';

@Injectable()
export class FloorPlanRepository extends FloorPlanModelClass implements FloorPlanInterface<any> {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }
  async createMappedSpace(createMappedSpaceInput: any, header) {
    try {
      let floorPlanSpace: any;
      floorPlanSpace = await this.floorPlanModel.find({
        where: {
          planSpaceId: createMappedSpaceInput.planSpaceId,
        },
      });

      if (!floorPlanSpace || floorPlanSpace.length === 0) {
        floorPlanSpace = await this.floorPlanModel.create({
          input: [
            {
              planSpaceId: createMappedSpaceInput.planSpaceId,
              createdAt: moment().toISOString(true),
              isDeleted: false,
              mappedSpaces: {
                create: [
                  {
                    node: {
                      createdAt: moment().toISOString(true),
                      isDeleted: false,
                      coordinates: JSON.stringify(createMappedSpaceInput.coordinates),
                      sqft: createMappedSpaceInput.sqft,
                      space: {
                        connect: {
                          where: {
                            node: {
                              id: +createMappedSpaceInput.spaceId,
                            },
                          },
                          edge: {
                            isDeleted: false,
                          },
                        },
                      },
                    },
                  },
                ],
              },
            },
          ],
        });
      } else {
        await this.mappedSpacesModel.create({
          input: [
            {
              createdAt: moment().toISOString(true),
              isDeleted: false,
              floorPlan: {
                connect: {
                  where: {
                    node: {
                      id: floorPlanSpace[0].id,
                    },
                  },
                },
              },
              coordinates: JSON.stringify(createMappedSpaceInput.coordinates),
              sqft: createMappedSpaceInput.sqft,
              space: {
                connect: {
                  where: {
                    node: {
                      id: +createMappedSpaceInput.spaceId,
                    },
                  },
                  edge: {
                    isDeleted: false,
                  },
                },
              },
            },
          ],
        });
      }

      return { name: 'ok' };
    } catch (error) {
      // if (error.response?.code) {
      //   const { code } = error.response;

      //   if (code == CustomWareHouseError.WAREHOUSE_ALREADY_EXISTS) {
      //     throw new wareHouse_already_exists_error();
      //   } else if (code == CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT) {
      //     throw new start_hour_is_not_valid_format();
      //   } else if (code == CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT) {
      //     throw new end_hour_is_not_valid_format();
      //   }
      // }
      throw error;
    }
  }

  async deleteMappedSpace(deleteMappedSpaceInput: any, header) {
    try {
      await this.mappedSpacesModel.update({
        where: {
          id: +deleteMappedSpaceInput.id,
        },
        update: {
          isDeleted: true,
          updatedAt: moment().toISOString(true),
        },
      });
      return { name: 'ok' };
    } catch (error) {
      throw error;
    }
  }
}
