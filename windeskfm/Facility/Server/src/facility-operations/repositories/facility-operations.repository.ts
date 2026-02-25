import { HttpException, Inject, Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, createDynamicCyperObject, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { FacilityOperationsInterface } from 'src/common/interface/facility-operations.interface';
import { CreateFacilityOperationDto } from '../dto/create-facility-operation.dto';
import { OgmService } from 'src/ogm/ogm.service';
import { FacilityOperationsModelClass } from '../model/facility-operations.model';
import { FacilityOperation } from '../entities/facility-operations.entity';
import { FinishOperationDto } from '../dto/finish-operation.dto';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class FacilityOperationsRepository extends FacilityOperationsModelClass implements FacilityOperationsInterface<any> {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,

  ) {
    super(ogmService);
  }

  async create(createFacilityOperationDto: CreateFacilityOperationDto, header) {
    try {
      if (createFacilityOperationDto.operation_type === 'divide') {
        return this.createDivideOperation(createFacilityOperationDto, header);
      }
      else if (createFacilityOperationDto.operation_type === 'alarm-location') {
        return this.createAlarmSuppression(createFacilityOperationDto, header);
      }
      else if (createFacilityOperationDto.operation_type === 'alarm-device') {
        return this.createAlarmSuppression(createFacilityOperationDto, header);
      }

      throw new HttpException('Invalid operation type', 400);

    } catch (error) {
      throw new HttpException('Internal server error', 500);
    }
  }

  async createFacilityOperation(createFacilityOperationDto: CreateFacilityOperationDto, header) {
    try {
      const { realm } = header;

      const newFacilityOperation = new FacilityOperation();
      const newFacilityOperationObject = assignDtoPropToEntity(newFacilityOperation, createFacilityOperationDto);
      delete newFacilityOperationObject['createdById'];
      delete newFacilityOperationObject['classificationId'];

      const facilityOperation = await this.facilityOperationModel.create({
        input: [
          {
            ...newFacilityOperationObject,
            isDone: true,
            facilityOperationsMain: {
              connect: {
                where: {
                  node: {
                    realm
                  }
                }
              }
            }
          }
        ]
      })

      return facilityOperation;
    } catch (error) {
      throw new HttpException('Internal server error', 500);
    }
  }

  async createAlarmSuppression(createFacilityOperationDto: CreateFacilityOperationDto, header) {
    try {
      const { realm } = header;
      const { alarm_suppression, ...data } = createFacilityOperationDto;

      const newFacilityOperation = new FacilityOperation();
      const newFacilityOperationObject = assignDtoPropToEntity(newFacilityOperation, data);
      delete newFacilityOperationObject['createdById'];
      delete newFacilityOperationObject['classificationId'];

      const kafkaData = {
        trId: 'tr_' + generateUuid(),
        referenceId: newFacilityOperationObject.key,
        data: {
          id: alarm_suppression.id,
          kind: alarm_suppression.kind,
          cmd: alarm_suppression.cmd,
        }
      }

      await this.httpService.post(this.configService.get('DESIGO_URL') + 'desigo_alarm_suppression', kafkaData, {});


      const facilityOperation = await this.facilityOperationModel.create({
        input: [
          {
            ...newFacilityOperationObject,
            isDone: true,
            alarmSuppression: {
              create: {
                node: {
                  id: alarm_suppression.id,
                  kind: alarm_suppression.kind,
                  cmd: alarm_suppression.cmd,
                }
              }
            },
            facilityOperationsMain: {
              connect: {
                where: {
                  node: {
                    realm
                  }
                }
              }
            }
          }
        ]
      })

      return facilityOperation;
    } catch (error) {
      throw new HttpException('Internal server error', 500);
    }
  }


  async createDivideOperation(createFacilityOperationDto: CreateFacilityOperationDto, header) {
    try {
      const { realm } = header;

      const newFacilityOperation = new FacilityOperation();
      const newFacilityOperationObject = assignDtoPropToEntity(newFacilityOperation, createFacilityOperationDto);
      delete newFacilityOperationObject['createdById'];
      delete newFacilityOperationObject['classificationId'];

      const facilityOperation = await this.divideOperationModel.create({
        input: [
          {
            ...newFacilityOperationObject,
            isDone: false,
            isComponentsChanged: false,
            facilityOperationsMain: {
              connect: {
                where: {
                  node: {
                    realm
                  }
                }
              }
            }
          }
        ]
      })

      return facilityOperation;

    } catch (error) {
      throw new HttpException('Internal server error', 500);
    }
  }

  async finishOperation(finishOperationDto: FinishOperationDto, header) {
    try {

      const facilityOperation = await this.facilityOperationModel.find({
        where: {
          key: finishOperationDto.key
        }
      })

      if (!facilityOperation) {
        throw new HttpException('Facility operation not found', 404);
      }

      if (facilityOperation[0].operation_type === 'divide') {
        return this.finishDivideOperation(finishOperationDto, header);
      }

      throw new HttpException('Invalid operation type', 400);
    } catch (error) {
      throw new HttpException('Internal server error', 500);
    }
  }

  async finishDivideOperation(finishDivideOperationDto: FinishOperationDto, header) {
    try {
      const divideOperation = await this.divideOperationModel.find({
        selectionSet: `
        {
          key
          isDone
          isComponentsChanged
          new_space_codes
          operation_type
          name
          divided_space_code
          changedComponentsConnection(where: {edge: {isDeleted: false}, node: {isDeleted: false}}) {
            edges {
              node {
                isDeleted
                isDesigoComponent
                tagNumber
                key
              }
              newSpaceCode
              isDeleted
            }
          }
        }
        `,
        where: {
          key: finishDivideOperationDto.key,
          isDeleted: false
        },
      })

      if (!divideOperation) {
        throw new HttpException('Divide operation not found', 404);
      }

      if (divideOperation[0].isDone) {
        throw new HttpException('Divide operation already done', 400);
      }

      if (!divideOperation[0].isComponentsChanged) {

        if (!((finishDivideOperationDto.space1.code === divideOperation[0].new_space_codes[0] || finishDivideOperationDto.space1.code === divideOperation[0].new_space_codes[1]) &&
          (finishDivideOperationDto.space2.code === divideOperation[0].new_space_codes[0] || finishDivideOperationDto.space2.code === divideOperation[0].new_space_codes[1]))) {
          throw new HttpException('Invalid space code', 400);
        }

        const changedComponents = [...finishDivideOperationDto.space1.components.map(component => ({
          create: [{
            node: {
              isDesigoComponent: component.isDesigoComponent,
              tagNumber: component.tagNumber,
              key: component.key,
              isDeleted: false
            },
            edge: {
              isDeleted: false,
              newSpaceCode: finishDivideOperationDto.space1.code
            }
          }]
        })), ...finishDivideOperationDto.space2.components.map(component => ({
          create: [{
            node: {
              isDesigoComponent: component.isDesigoComponent,
              tagNumber: component.tagNumber,
              key: component.key,
              isDeleted: false
            },
            edge: {
              isDeleted: false,
              newSpaceCode: finishDivideOperationDto.space2.code
            }
          }]
        }))]

        await this.divideOperationModel.update({
          where: {
            key: finishDivideOperationDto.key
          },
          update: {
            isComponentsChanged: true,
            changedComponents: changedComponents
          }
        })
      }


      // desigo sent just desigo components
      let kafkaData

      if (divideOperation[0].isComponentsChanged) {
        kafkaData = {
          trId: 'tr_' + generateUuid(),
          referenceId: divideOperation[0].key,
          data: {
            from: divideOperation[0].divided_space_code,
            to: divideOperation[0].new_space_codes.map(code => {
              const components = divideOperation[0].changedComponentsConnection.edges.filter(edge => edge.newSpaceCode === code).map(edge => edge.node);
              const spaceName = finishDivideOperationDto.space1.code === code ? finishDivideOperationDto.space1.spaceName : finishDivideOperationDto.space2.spaceName;
              return {
                locationId: code,
                locationDescription: spaceName,
                componentIds: components.filter(component => component.isDesigoComponent).map(component => component.tagNumber)
              }
            })
          }
        }
      }
      else {
        kafkaData = {
          trId: 'tr_' + generateUuid(),
          referenceId: divideOperation[0].key,
          data: {
            from: divideOperation[0].divided_space_code,
            to: divideOperation[0].new_space_codes.map(code => {
              const components = finishDivideOperationDto.space1.code === code ? finishDivideOperationDto.space1.components : finishDivideOperationDto.space2.components;
              const spaceName = finishDivideOperationDto.space1.code === code ? finishDivideOperationDto.space1.spaceName : finishDivideOperationDto.space2.spaceName;
              return {
                locationId: code,
                locationDescription: spaceName,
                componentIds: components.filter(component => component.isDesigoComponent).map(component => component.tagNumber)
              }
            }),
          }
        }
      }

      await this.httpService.post(this.configService.get('DESIGO_URL') + 'location_partition', kafkaData, {});

      // await this.kafkaService.producerSendMessage('location_partition', JSON.stringify(kafkaData));



      await this.divideOperationModel.update({
        where: {
          key: finishDivideOperationDto.key
        },
        update: {
          isDone: true
        }
      })

      return divideOperation[0];



    } catch (error) {
      console.log(error);
      throw new HttpException(error, 500);
    }
  }
}
