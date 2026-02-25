import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { DesigoRepository } from './repositories/desigo.repository';
import { Desigo } from './entities/desigo.entity';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { DesicoLocationPartition, DesigoAlarmSuppression, DesigoLocationInsertUpdate, DesigoLocationMerger } from './desigo.interface';
import { ConfigService } from '@nestjs/config';
import { encriptForBase64 } from 'src/common/func/common.func';

@Injectable()
export class DesigoService {
  constructor(
    @Inject(RepositoryEnums.DESIGO)
    private readonly desigoRepository: DesigoRepository,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
  ) { }

  async logDesigoData(endpoint: string, payload: any, trId: string) {
    try {
      const desigo = new Desigo();
      desigo.endpoint = endpoint;
      desigo.referenceId = payload?.referenceId ? payload?.referenceId.toString() : ""
      desigo.payload = JSON.stringify(payload);

      desigo.trId = trId;
      await this.desigoRepository.DesigoMainModel.update({
        where: {

          realm: "IFM"
        },
        update: {
          Desigo: [
            {
              create: [
                {
                  node: {
                    ...desigo
                  },
                  edge: {
                    isDeleted: false,
                  },
                },
              ],
            },
          ],
        },
      });
    } catch (e) {
      throw e;
    }
  }

  async locationInsertUpdate(kafkaData: {
    trId: string;
    referenceId: any;
    locations: DesigoLocationInsertUpdate[];
  }) {
    try {
      const authToken = await this.authenticateDesigo();
      const endPoint = `${process.env.DESIGO_URL}location_insert_update`;

      const headers = {
        'Content-Type': 'application/json',
        Authorization: authToken,
        'X-Global-Transaction-Id': kafkaData.trId || '',
      };

      const body = kafkaData.locations;

      const response = await this.httpService.post(endPoint, body, headers);
      this.logDesigoData(endPoint, body, kafkaData.trId);
      return true;
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async locationDelete(kafkaData: { trId: string; referenceId: any; locations: string[] }) {
    try {
      const authToken = await this.authenticateDesigo();
      const endPoint = `${process.env.DESIGO_URL}location_delete`;


      const headers = {
        'Content-Type': 'application/json',
        Authorization: authToken,
        'X-Global-Transaction-Id': kafkaData.trId || '',
      };

      const body = kafkaData.locations;

      const response = await this.httpService.post(endPoint, body, { headers });
      this.logDesigoData(
        endPoint,
        { locations: kafkaData.locations, referenceId: kafkaData.referenceId },
        kafkaData.trId,
      );
      return true;
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async locationMoveChange(kafkaData: any) {
    try {
      const authToken = await this.authenticateDesigo();
      const endPoint = `${process.env.DESIGO_URL}location_move_change`;
      const data = JSON.stringify(kafkaData);


      const headers = {
        'Content-Type': 'application/json',
        Authorization: authToken,
        'X-Global-Transaction-Id': kafkaData.trId || '',
      };

      const response = await this.httpService.post(endPoint, {
        from: kafkaData.from,
        to: kafkaData.to
      }, headers);
      this.logDesigoData(endPoint, data, kafkaData.trId);
      return true;
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async locationMerger(kafkaData: { trId: string; referenceId: any; data: DesigoLocationMerger; isCreateJointSpace: boolean }) {
    try {
      const authToken = await this.authenticateDesigo();
      const endPoint = `${process.env.DESIGO_URL}location_merger`;

      switch (kafkaData?.isCreateJointSpace) {
        case true:
          const headers = {
            'Content-Type': 'application/json',
            Authorization: authToken,
            'X-Global-Transaction-Id': kafkaData.trId || '',
          };

          let desigoNode = await this.desigoRepository.DesigoModel.find({
            where: {
              jointSpaceCode: kafkaData?.data?.to?.locationId,
              DesigoMain: {
                realm: 'IFM',
              },
            },
          });


          const data = {
            from: desigoNode[0].jointSpaceChildrenCodes,
            to: { locationId: desigoNode[0].jointSpaceCode, locationDescription: kafkaData?.data?.to?.locationDescription }
          }
          const response = await this.httpService.post(endPoint, data, headers);

          break;

        case false:

          let desigo = await this.desigoRepository.DesigoModel.find({
            where: {
              jointSpaceCode: kafkaData?.data?.to?.locationId,
              DesigoMain: {
                realm: 'IFM',
              },
            },
          });

          if (desigo.length > 0) {
            let jointSpaceChildrenCodes = Array.from(
              new Set([...(desigo[0]?.jointSpaceChildrenCodes || []), ...kafkaData?.data?.from]),
            );

            await this.desigoRepository.DesigoModel.update({
              where: {
                key: desigo[0].key,
                jointSpaceCode: kafkaData?.data?.to?.locationId,
              },
              update: {
                jointSpaceChildrenCodes,
              },
            });
          } else {
            const desigo = new Desigo();
            desigo.endpoint = endPoint;
            desigo.referenceId = kafkaData?.referenceId.toString()
            desigo.payload = JSON.stringify(kafkaData);
            desigo.trId = kafkaData?.trId;

            await this.desigoRepository.DesigoMainModel.update({
              where: {
                realm: 'IFM',
              },
              update: {
                Desigo: [
                  {
                    create: [
                      {
                        node: {
                          ...desigo,
                          jointSpaceCode: kafkaData?.data?.to?.locationId,
                          jointSpaceChildrenCodes: kafkaData?.data?.from,
                        },
                        edge: {
                          isDeleted: false,
                        },
                      },
                    ],
                  },
                ],
              },
            });
          }


          break;
        default:
          break;
      }

      return true;
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async locationPartition(kafkaData: { trId: string; referenceId: any; data: DesicoLocationPartition }) {
    try {
      const authToken = await this.authenticateDesigo();
      const endPoint = `${process.env.DESIGO_URL}location_partition`;

      const headers = {
        'Content-Type': 'application/json',
        Authorization: authToken,
        'X-Global-Transaction-Id': kafkaData.trId || '',
      };


      const response = await this.httpService.post(endPoint, kafkaData.data, headers);
      this.logDesigoData(endPoint, kafkaData, kafkaData.trId);
      return true;
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }


  async componentInsertUpdate(components: {
    locationId: string,
    componentId: string,
    componentDescription: string,
  }[], trId: string) {
    try {
      const authToken = await this.authenticateDesigo();
      const componentInsertUpdateUrl = this.configService.get('DESIGO_URL') + "component_insert_update"
      await this.httpService.post(componentInsertUpdateUrl, components, {
        'Content-Type': 'application/json',
        "X-Global-Transaction-Id": trId,
        "Authorization": authToken
      });
      this.logDesigoData(componentInsertUpdateUrl, components, trId);
    }
    catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async componentMoveChange(updateDto: {
    from: String // componentId,
    to: {
      locationId: string,
      componentId: string,
      componentDescription: string,
    }
  }, trId: string) {
    try {
      const authToken = await this.authenticateDesigo();
      const componentMoveChangeUrl = this.configService.get('DESIGO_URL') + "component_move_change"
      await this.httpService.post(componentMoveChangeUrl, updateDto, {
        'Content-Type': 'application/json',
        "X-Global-Transaction-Id": trId,
        "Authorization": authToken
      });
      this.logDesigoData(componentMoveChangeUrl, updateDto, trId);
    }
    catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async componentDelete(components: String[], trId: string) {
    try {
      const authToken = await this.authenticateDesigo();
      const componentDeleteUrl = this.configService.get('DESIGO_URL') + "component_delete"
      await this.httpService.post(componentDeleteUrl, components, {
        'Content-Type': 'application/json',
        "X-Global-Transaction-Id": trId,
        "Authorization": authToken
      });
      this.logDesigoData(componentDeleteUrl, components, trId);
    }
    catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async alarmSuppression(trId: string, referenceId: string, data: DesigoAlarmSuppression) {
    try {
      const authToken = await this.authenticateDesigo();
      const alarmSuppressionUrl = this.configService.get('DESIGO_URL') + "alarm_status"
      await this.httpService.post(alarmSuppressionUrl, data, {
        'Content-Type': 'application/json',
        "X-Global-Transaction-Id": trId,
        "Authorization": authToken
      });
      this.logDesigoData(alarmSuppressionUrl, { ...data, referenceId }, trId);
      return true;
    }
    catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          error: 'Failed to update location in Desigo',
          details: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async authenticateDesigo() {
    const username = await this.configService.get('SAP_USER');
    const password = '#' + (await this.configService.get('SAP_PASSWORD'));
    const base64data = encriptForBase64(username, password);
    return base64data;
  }
}
