/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { SiemensInterface, YYSInterface } from 'src/common/interface/sap.interface ';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { InvalidRequest } from 'src/common/bad.request.exception';
import { invalid_request } from 'src/common/const/custom.error.object';
import { CreateYYSDto } from 'src/yys/dto/create.yys.dto';
import { YYSEntity } from 'src/yys/entities/header.entity';
import { SiemensEntity } from '../entities/header.entity';
import {
  AlertClearDto,
  AlertStatusDto,
  ComponentSuppressionDto,
  CreateSiemensFaultTaskDto,
  WoIdDto,
  WoUpdateStatusDto,
} from '../dto/create.siemens.dto';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { ComponentDto } from '../dto/component.siemens.dto';
import { encriptForBase64 } from 'src/common/func/common.func';
import { response } from 'express';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { RedisService } from 'src/redis/service/redis.service';
import { MongoSchemaEnum } from '../dto/siemens.response.dto';
import { Model } from 'mongoose';

import { InjectModel } from '@nestjs/mongoose';
import { LogDocument } from 'src/sap/schemas/log.schema';
import { KeyValue, KeyValueDocument } from '../schemas/key.value.schema';
const moment = require('moment');

// import { createClient } from 'redis';
// const client = createClient();
// client.on('error', (err) => console.error('Redis Client Error', err));

@Injectable()
export class SiemensRepository implements SiemensInterface {
  constructor(
    @InjectModel(MongoSchemaEnum.LOG) private readonly logModel: Model<LogDocument>,
    @InjectModel(MongoSchemaEnum.KEYVALUE) private readonly keyValueModel: Model<KeyValueDocument>,
    private readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
    private readonly kafkaService: NestKafkaService,
    private readonly redisService: RedisService,

  ) { }

  async createFaultTask(createFaultTaskDto: CreateSiemensFaultTaskDto, header: any) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, authorization } = header;

      const siemensEntity = new SiemensEntity();

      const siemensObject = assignDtoPropToEntity(siemensEntity, createFaultTaskDto);

      siemensObject['isAlertActive'] = true;

      const siemnsRootNode = await this.neo4jService.findByLabelAndFilters(['SiemensMain'], { realm });

      const siemensFaultNode = await this.neo4jService.createNode(siemensObject, [
        Neo4jLabelEnum.SIEMENS,
        Neo4jLabelEnum.TASK,
        Neo4jLabelEnum.FAULT,
      ]);

      const createTaskUrl_env_array = (await this.configService.get('CREATE_TASK_URL'))?.split('/'); //env de değişiklik yapmamak için

      const createTaskUrl = createTaskUrl_env_array[0] + '//' + createTaskUrl_env_array[2] + '/V2/task/create';
      const {
        priority,
        description,
        requestedLocations,
        requestedComponents,
        requestType,
        woCategory,
        appointmentDate,
      } = createFaultTaskDto;

      const facilityUrl = `${await this.configService.get('STRUCTURE_URL')}/by/code`

      const facilityStructureData = await this.httpService
        .post(
          facilityUrl,
          {
            identifier: requestedLocations[0],
            label: [],
          },
          { authorization },
        )
        .then()
        .catch((error) => {
          throw new HttpException({ message: 'Space not found' }, 404);
        });

      const componentGetArray = requestedComponents?.map((data) => {
        return { code: data };
      });


      let componentUrl = `${await this.configService.get('GET_MULTIPLE_COMPONENT_URL')}/by/code`
      if (componentUrl == undefined || componentUrl == null)
        throw new HttpException({ message: 'component service url value not found.' }, 404);


      
      let componentData;
      componentGetArray?.length > 0 && componentGetArray[0]?.code != ''
        ? (componentData = await this.httpService
          .post(
            componentUrl,
            { componentGetArray },
            { authorization },
          )
          .then()
          .catch((error) => {
            throw new HttpException({ message: 'Component not found' }, 404);
          }))
        : undefined;

      if (componentData) {
        if (componentData?.[0]?.[0]?.['_fields']?.[0]?.properties?.structure?.code !== requestedLocations[0]) {
          throw new HttpException({ message: 'The selected space and the component space do not match.' }, 404);
        }
      }
      let asset = [
        {
          id: componentData?.[0]?.[0]?.['_fields']?.[0]?.identity?.low.toString(),
          label: ['Component'],
        },
      ];

      let location = [
        {
          id: facilityStructureData?.id.toString(),
          label: ['Space'],
        },
      ];

      const faultTaskPayload = {
        createTaskInput: {
          createTaskParamsInput: {
            isMyWork: true,
          },
          taskPropsInput: {
            name: 'name' in createFaultTaskDto ? createFaultTaskDto.name : 'Siemens Decigo Task',
            description: description,
            appointmentDate: appointmentDate,
            timeZone: 'otherServiceTimeZone', //workorder da task create edilirken workorder env den timeZone set edilecek.

            integrationSource: 'Siemens',
            integrationCode: siemensFaultNode.properties.relEventID,
            integrationTransactionId: siemensFaultNode.properties.relEventID,
            fromIntegration: true,

            url: 'WINTEGRATION_SIEMENS_URL',
            urlType: 'GET',
          },
          createTaskRelationsInCodeInput: {
            templatedBy: 'Fault001',
            priority: [priority],
            woCategory: [woCategory],
            requestType: [requestType],
          },
          createTaskRelationsOutInput: {
            // ...(componentData && {requestedComponents: requestedComponents}) ,
            requestedBy: [
              {
                id: header?.user?.id,
                label: ['User'],
              },
            ],
            requestedSpaces: location,
            ...(componentData?.[0]?.[0]?.['_fields']?.[0]?.identity?.low &&
              { requestedComponents: asset }),

            referenceId: [
              {
                id: siemensFaultNode.identity.low.toString(),
                label: ['Siemens'],
              },
            ],
          },
        },
        header,
        trId,
        siemensFaultNode,
        siemnsRootNode,
      };

      //await this.kafkaService.producerSendMessage('createFaultTaskForOtherService', JSON.stringify(faultTaskPayload));
      let createdTask = await this.httpService.post(createTaskUrl, faultTaskPayload.createTaskInput, { authorization });
      return { createdTask, faultTaskPayload };



    } catch (error) {
      throw error;
    }
  }
  async alertClear(alertClearDto: AlertClearDto, header: any) {
    try {
      const { isAlertActive, relEventID } = alertClearDto;

      console.log('alertClearDto', alertClearDto);

      const siemensFaultNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
        { isDeleted: false, relEventID },
        [Neo4jLabelEnum.VIRTUAL],
      );

      if (!siemensFaultNode?.length) {
        throw new HttpException('not found', 400);
      }
      await this.neo4jService.updateByIdAndFilter(
        siemensFaultNode[0].get('n').identity.low,
        siemensFaultNode[0].get('n').labels,
        { isDeleted: false },
        [],
        { isAlertActive },
      );

      return { status: 200, message: 'success' };
    } catch (error) {
      throw new HttpException(error, 400);
    }
  }

  async componentSuppression(componentSuppressionDto: ComponentSuppressionDto, header) {
    try {
      const { cmd, componentId, componentType, key, start } = componentSuppressionDto;
      console.log('componentSuppressionDto', componentSuppressionDto);

      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);
      const componentSuppressionUrl = (await this.configService.get('SIEMENS_URL')) + '/' + 'work_order_suppression';
      const body = { kind: componentType, id: `${componentId}`, cmd };

      const response = await this.httpService.post(componentSuppressionUrl, body, {
        'X-Global-Transaction-Id': key,
        authorization: base64data,
      });   // TEST için kapatılabilir

      console.log('componentSuppresiion', response);

      if (start) {
        const beginningSuspendCase = response?.returnCode === 0 ? response?.currentState : false;
        //  const beginningSuspendCase =  "false" ;   //TEST için açılabilir

        const akey = `checklist_${key}_${componentType}_${componentId}`
        const msg = {
          key: akey,
          // state: JSON.stringify({cmd:beginningSuspendCase})
          valueBoolean: beginningSuspendCase
        };
        const keyValueEntry = new this.keyValueModel(msg);
        keyValueEntry.save();

        //await this.redisService.set(`checklist_${key}_${componentType}_${componentId}`,JSON.stringify({cmd:beginningSuspendCase}));
      }
      else {
        const akey = `checklist_${key}_${componentType}_${componentId}`;
        await this.keyValueModel.deleteOne({ key: akey });
        // await this.redisService.delete(`checklist_${key}_${componentType}_${componentId}`);
      }


      return response;
    } catch (error) {
      throw new HttpException(error, 400);
    }
  }
  async checkAlarmStatus(alertStatusDto: AlertStatusDto, header) {
    try {

      const { pointSystemId, relEventID } = alertStatusDto;
      console.log('alertStatusDto', alertStatusDto);

      // const woNode = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK, Neo4jLabelEnum.VIRTUAL],
      //   { isDeleted: false, referenceId: woId },
      // );
      // if (!woNode?.length) {
      //   throw new HttpException('node not found', 400);
      // }

      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const siemensNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SIEMENS],
        { isDeleted: false, pointSystemId, relEventID },
      );

      // const siemensNode = await this.neo4jService.getParentByIdAndFilters(
      //   woNode[0].get('n').identity.low,
      //   woNode[0].get('n').labels,
      //   { isDeleted: false },
      //   [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
      //   { isDeleted: false },
      //   RelationName.HAS_VIRTUAL_RELATION,
      //   { isDeleted: false },
      //   1,
      // );
      if (!siemensNode?.length) {
        throw new HttpException('node not found', 400);
      }
      const body = {
        pointSystemId: siemensNode?.[0]?.get('n').properties?.pointSystemId,
        relEventId: siemensNode?.[0]?.get('n').properties?.relEventID,
      };

      const checkAlarmStatusUrl = (await this.configService.get('SIEMENS_URL')) + '/' + 'alarm_status';

      const alertStatus = await this.httpService.post(checkAlarmStatusUrl, body, {
        'X-Global-Transaction-Id': siemensNode?.[0]?.get('n').properties.relEventID,
        authorization: base64data,
      });

      console.log('alertStatus', alertStatus);

      let eventStatus = alertStatus?.eventStatus;

      return eventStatus;
    } catch (error) {
      throw new HttpException(error, 400);
    }
  }
  async woUpdateStatus(woUpdateStatusDto: WoUpdateStatusDto, header) {
    try {

      const { woId, workOrderStatus } = woUpdateStatusDto;
      console.log('woUpdateStatusDto', woUpdateStatusDto);

      const woNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: woId.toString() },
      );
      if (!woNode?.length) {
        throw new HttpException('node not found', 400);
      }

      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const siemensNode = await this.neo4jService.getParentByIdAndFilters(
        woNode[0].get('n').identity.low,
        woNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );
      console.log('siemenssssssss', siemensNode);

      const body = {
        workOrderId: woId,
        workOrderStatus,
        pointSystemId: siemensNode.get('parent').properties.pointSystemId,
        relEventId: siemensNode.get('parent').properties.relEventID
      };

      const woUpdateSiemensUrl = (await this.configService.get('SIEMENS_URL')) + '/' + 'work_order_update';
      const woUpdate = await this.httpService.post(woUpdateSiemensUrl, body, {
        'X-Global-Transaction-Id': siemensNode.get('parent').properties.relEventID,
        authorization: base64data,
      });
      console.log('woUpdate', woUpdate);
      return woUpdate;
    } catch (error) {
      throw new HttpException(error, 400);
    }
  }

  async getFaultTask(id: any, header: any) {
    try {
      // const woNode = await this.neo4jService.findByLabelAndFilters(
      //   [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
      //   { isDeleted: false, referenceId: id },
      // );
      const woNode = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
        { isDeleted: false },
      );
      if (!woNode) {
        throw new HttpException('node not found', 400);
      }

      // const siemensNode = await this.neo4jService.getParentByIdAndFilters(
      //   woNode[0].get('n').identity.low,
      //   woNode[0].get('n').labels,
      //   { isDeleted: false },
      //   [Neo4jLabelEnum.FAULT, Neo4jLabelEnum.SIEMENS, Neo4jLabelEnum.TASK],
      //   { isDeleted: false },
      //   RelationName.HAS_VIRTUAL_RELATION,
      //   { isDeleted: false },
      //   1,
      // );

      return woNode.properties;
    } catch (error) {
      throw error;
    }
  }
  async syncComponents(header): Promise<ComponentDto[]> {
    try {
      const { realm, authorization } = header;
      const syncComponentsUrl = await this.configService.get('SYNC_COMPONENTS_URL');

      const response = await this.httpService.get(syncComponentsUrl, { authorization });
      console.log(response);

      const mappedData = response.map((component) => ({
        deviceID: component.id,
        deviceName: component.name,
        location:
          component.location && component.location[0] && component.location[0].architecturalCode
            ? component.location[0].architecturalCode
            : null,
        systemID: component.system ? component.system.id : null,
        systemName: component.system ? component.system.name : null,
      }));

      return mappedData;
    } catch (error) {
      console.error(error);
      throw new Error('Failed to sync components' + error);
    }
  }
}
