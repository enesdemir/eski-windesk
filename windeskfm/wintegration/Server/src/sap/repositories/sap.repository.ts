/* eslint-disable @typescript-eslint/no-unused-vars */
import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SapInterface } from 'src/common/interface/sap.interface ';
import {
  cannot_return_items,
  exception_array_handled,
  invalid_classification,
  invalid_request,
  multiple_process_error,
  node_not_foundV2,
  null_valuev2,
  sat_not_exist,
  type_not_exist,
  warehouse_not_exist,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import {
  InvalidRequest,
  NodeNotFound,
  SatNotFound,
  TypeNotFound,
  WareHouseNotFound,
  WrongClassification,
  WrongIdProvided,
} from 'src/common/bad.request.exception';
import { ConfigService } from '@nestjs/config';
import { SapResponseDto } from '../dto/sap.response.dto';
import { ComponentEntity, ResourceEntity, SpareEntity, TypeEntity } from '../entities/spare.entity';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateMaterialDto, TypeGetDto, TypeGetObject } from '../dto/create.material.dto';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import * as moment from 'moment';
import { CreateResourceTypeDto } from '../dto/create.resource.type.dto';
import { CreateSpareTypeDto } from '../dto/create.spare.type.dto';
import { typeCreateKafkaTopicArray, typeVirtualProps } from 'src/common/const/virtual.node.properties';
import { avaiableCreateVirtualPropsGetter } from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ResourceTypeEnum, SpareTypeEnum } from 'src/common/const/space.type.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { FacilityStructureNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { TypeSuperSetEnum } from 'src/common/const/classname.enum';
import { CreateBlockMaterialDto } from '../dto/create.block.material.dto';
import { CreateSapSatRequestDto } from '../dto/create.sat.request.dto';
import { encriptForBase64, getKeyByValue } from 'src/common/func/common.func';
import { DeleteSapSatRequestDto } from '../dto/delete.sat.request.dto';
import { StatusEnum, UpdateSapSatMaterialDto } from '../dto/update.sat.material.dto';
import { CONTAINS, validate } from 'class-validator';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { MaterialConsumptionDto } from '../dto/material.consumption.dto';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { WintegrationTopics } from 'src/common/const/kafta.topic.enum';
import { SapModelClass } from '../model/sap.model';
import { OgmService } from 'src/ogm/ogm.service';
//import { Data } from 'src/graphql/gql-types';
import { SapMahal } from '../entities/header.entity';
import { add } from 'winston';
import { spanTimeInputToSeconds } from '@sentry/core';
import { Data, TaskData } from '../dto/create.structure.dto';

@Injectable()
export class SapRepository extends SapModelClass implements SapInterface {
  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    private readonly kafkaService: NestKafkaService,
    private readonly searchStringRepository: SearchStringRepository,
    
  ) {
    super(ogmService);
  }

  async createClassification(
    name: string,
    code: string,
    parentId: string = '0',
    label: string,
    isFirstLevelCreation = true,
    header,
  ) {
    try {
      const { language, authorization } = header;
      const createBrandModelNodeUrl = await this.configService.get('CREATE_ASSET_CLASSIFICATION');
      if (isFirstLevelCreation) {
        const getBrandModelTrRootNodeUrl =
          (await this.configService.get('GET_ASSET_ROOT_CLASSIFICATION_BY_LABEL')) + `/${label}_tr`;
        const brandModelTrRootNode = await this.httpService.get(getBrandModelTrRootNodeUrl, {
          authorization,
          language: 'tr',
        });

        const key = generateUuid();
        const brandModelObj = {
          code,
          name,
          key,
          tag: [],
          description: 'SAP Created',
          labels: ['BrandModel'],
          parentId: brandModelTrRootNode[0].identity.low,
        };
        const createdClassificationNode = await this.httpService.post(createBrandModelNodeUrl, brandModelObj, {
          authorization,
          language: 'tr',
        });
        return createdClassificationNode;
      } else {
        const key = generateUuid();
        const brandSubModelObj = {
          code,
          name,
          key,
          tag: [],
          description: 'SAP Created',
          labels: ['BrandModel'],
          parentId,
        };
        const createdClassificationBrandSubNode = await this.httpService.post(
          createBrandModelNodeUrl,
          brandSubModelObj,
          { authorization, language: 'tr' },
        );
        return createdClassificationBrandSubNode;
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async updateSatMaterialRequest(updateSatMaterialdto: UpdateSapSatMaterialDto, header: any) {
    const trId = generateUuid();

    let reqLogObj = {
      transactionId: trId,
      activityName: 'Update Sat Material Request',
      date: moment().toISOString(true),
      requestBody: updateSatMaterialdto,
      type: 'request',
      integrationType: 'SAP',
    };
    this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqLogObj));
    console.log(JSON.stringify(reqLogObj));

    try {
      const { realm, authorization, user } = header;

      const satRequestsRootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SATREQUESTS], {
        realm,
      });
      const satRequestsNodes = await this.neo4jService.findChildrensByIdAndFilters(
        satRequestsRootNode[0].get('n').identity.low,
        satRequestsRootNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SATREQUEST],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      let updateSatMaterialArr = [];

      for (let index = 0; index < updateSatMaterialdto.updateSatMaterialArr.length; index++) {
        const satRequestNode = satRequestsNodes.find((satRequest) => {
          if (
            satRequest.get('children').properties.etNumber ===
            updateSatMaterialdto.updateSatMaterialArr[index].et_number
          ) {
            return satRequest;
          }
        });

        if (!satRequestNode) {
          throw new HttpException(
            sat_not_exist({ no: updateSatMaterialdto.updateSatMaterialArr[index].et_number }),
            400,
          );
        }
        const key = getKeyByValue(StatusEnum, updateSatMaterialdto.updateSatMaterialArr[index].status);

        const updateAssetObject = {
          headerId: satRequestNode.get('children').properties.headerId,
          materialNodeId: updateSatMaterialdto.updateSatMaterialArr[index].tracking_no,
          etNumber: updateSatMaterialdto.updateSatMaterialArr[index].et_number,
          status: key,
        };
        updateSatMaterialArr.push(updateAssetObject);
      }

      console.log(updateSatMaterialArr);

      const updateAssetSatUrl = await this.configService.get('UPDATE_SAT_REQUEST_URL');

      const finalObject = { updateSatMaterialArr, trId };

      let result = await this.httpService.post(updateAssetSatUrl, finalObject, {
        authorization,
        'Application-User': user,
      });

      result = result.updatedMaterials.map((material) => {
        delete material['headerId'];
        material['tracking_no'] = material['materialNodeId'];
        material['et_number'] = material['etNumber'];
        delete material['materialNodeId'];
        delete material['etNumber'];
        return material;
      });

      let resLogObj = {
        transactionId: trId,
        activityName: 'Update Sat Material Request',
        date: moment().toISOString(true),
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      return { message: 'successfully updated status', statusCode: 200, updatedMaterials: result };
    } catch (error) {
      const code = error.response?.code;
      console.log(error.response);
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.MULTIPLE_PROCESS_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.TYPE_NOT_EXIST) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.SAT_NOT_EXIST) {
          throw new SatNotFound({ args: error.response.params });
        }
        if (error.response?.code == CustomAssetError.CANNOT_NOT_RETURN_MATERİAL) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.SPARE_SERIAL_NUMBER_COUNT_GREATER_THAN_1_EXCEPTION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        if (error?.status) {
          throw new HttpException(error, error.status);
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }

  async createSatRequest(sapCreateSatRequest: CreateSapSatRequestDto, header: any) {
    const trId = generateUuid();
    try {
      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const { realm, authorization, user } = header;

      const materialTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const materialRequestArray = sapCreateSatRequest.createSapSatRequestArr.filter((item) => {
        if (item.satType === 'Material') {
          return item;
        }
      });

      const serviceRequestArray = sapCreateSatRequest.createSapSatRequestArr.filter((item) => {
        if (item.satType === 'Service') {
          return item;
        }
      });

      let requestArray = [];
      let praccountArray = [];
      for (let index = 0; index < materialRequestArray.length; index++) {
        const typeNode = materialTypes.find((type) => {
          if (
            type.get('children').properties.type_code === materialRequestArray[index].typeCode &&
            type.get('children').properties.superSet === materialRequestArray[index].superSet
          ) {
            return type;
          }
        });

        if (!typeNode) {
          throw new HttpException(type_not_exist({}), 400);
        }

        const requestObj = {
          Trackingno: materialRequestArray[index].materialNodeId,
          Material: materialRequestArray[index].typeCode,
          PreqItem: materialRequestArray[index].preqItem,
          // PurGroup: typeNode.get('children').properties.purchase_group_code,
          PurGroup: 'D01',
          Plant: typeNode.get('children').properties.manufacturing_place,
          Quantity: materialRequestArray[index].quantity,
          Unit: typeNode.get('children').properties.unit_code,
          PreqPrice: materialRequestArray[index].preqPrice,
          Currency: typeNode.get('children').properties.currency,
          // MatlGroup:"100011"
        };
        if (materialRequestArray[index].materialGroup) {
          requestObj['MatlGroup'] = materialRequestArray[index].materialGroup;
        }
        if (materialRequestArray[index].materialUsage) {
          requestObj['Acctasscat'] = materialRequestArray[index].materialUsage;
          let praccount = {
            PreqItem: materialRequestArray[index].preqItem,
            // SerialNo: materialRequestArray[index].serialNo,
            // SerialNo: "01",
            Quantity: materialRequestArray[index].quantity,
            NetValue: materialRequestArray[index].preqPrice,
            // Costcenter: materialRequestArray[index].costCenter,
            // Costcenter: "15000",
            // GlAccount: "7401001001",
            GlAccount: '',
            AssetNo: '',
            // Orderid: materialRequestArray[index].orderId,
            // Orderid: "",
            // Orderid: "000000920004" -- ic sapris
            // Orderid: "8580000000" -- yoy (x)
            // Orderid: "2580100000" -- yoy (x)
            // Orderid: "000000920004" // 920004
          };
          if (materialRequestArray[index].serialNo) {
            praccount['SerialNo'] = materialRequestArray[index].serialNo;
          }
          if (materialRequestArray[index].costCenter) {
            praccount['Costcenter'] = materialRequestArray[index].costCenter;
          }
          if (materialRequestArray[index].orderId) {
            praccount['Orderid'] = materialRequestArray[index].orderId;
          }
          praccountArray.push(praccount);
        }
        requestArray.push(requestObj);
      }
      for (let index = 0; index < serviceRequestArray.length; index++) {
        const requestObj = {
          Trackingno: serviceRequestArray[index].materialNodeId,
          PreqItem: serviceRequestArray[index].preqItem,
          // PurGroup: serviceRequestArray[index].purchase_group_code,
          PurGroup: 'D07',
          Plant: '1100',
          // Unit: "ST",
          Unit: 'ADT',
          ShortText: serviceRequestArray[index].shortText,
          Quantity: serviceRequestArray[index].quantity,
          PreqPrice: serviceRequestArray[index].preqPrice,
          Currency: serviceRequestArray[index].currency,
          Acctasscat: serviceRequestArray[index].materialUsage,
          // MatlGroup:serviceRequestArray[index].materialGroupCode
          // MatlGroup:"100011"
        };
        if (serviceRequestArray[index].materialGroup) {
          requestObj['MatlGroup'] = serviceRequestArray[index].materialGroup;
        }
        let praccount = {
          PreqItem: serviceRequestArray[index].preqItem,
          SerialNo: serviceRequestArray[index].serialNo,
          Quantity: serviceRequestArray[index].quantity,
          NetValue: serviceRequestArray[index].preqPrice,

          // Costcenter: serviceRequestArray[index].costCenter,
          // Costcenter: "0000015000",
          // GlAccount: "7401001001",
          GlAccount: '',
          AssetNo: '',
          // Orderid: serviceRequestArray[index].orderId
          // Orderid: ""
          // Orderid: "000000920004" // - 2580100000
        };
        if (serviceRequestArray[index].serialNo) {
          praccount['SerialNo'] = serviceRequestArray[index].serialNo;
        }
        if (serviceRequestArray[index].costCenter) {
          praccount['Costcenter'] = serviceRequestArray[index].costCenter;
        }
        if (serviceRequestArray[index].orderId) {
          praccount['Orderid'] = serviceRequestArray[index].orderId;
        }

        praccountArray.push(praccount);
        requestArray.push(requestObj);
      }
      //console.log(requestArray);

      if (!requestArray.length) {
        throw new HttpException(type_not_exist({}), 400);
      }

      const finalRequestObj = {
        PrType: 'ZWIN',
        Pritem: requestArray,
      };
      if (praccountArray.length > 0) {
        finalRequestObj['Praccount'] = praccountArray;
      }

      let reqLogObj = {
        transactionId: trId,
        activityName: 'Create SAT Request',
        date: moment().toISOString(true),
        requestBody: finalRequestObj,
        type: 'request',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqLogObj));
      console.log(JSON.stringify(reqLogObj));

      const sapCreateSatUrl = (await this.configService.get('SAP_URL')) + '/zmm_fm_sat_olustur';
      const result = await this.httpService.post(
        sapCreateSatUrl,
        { ...finalRequestObj },
        { authorization: base64data, 'Application-User': user },
      );

      let resLogObj = {
        transactionId: trId,
        activityName: 'Create SAT Request',
        date: moment().toISOString(true),
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      if (result.EtNumber.length === 0) {
        throw new HttpException(JSON.stringify(result.EtReturn[0].Message), 400);
      }

      const satRequestsRootNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.SATREQUESTS],
        { isDeleted: false },
        [],
      );

      const updatedAt = moment().toISOString(true);
      const satRequestNode = await this.neo4jService.createNode(
        {
          etNumber: result.EtNumber[0],
          headerId: sapCreateSatRequest.headerId,
          isDeleted: false,
          isActive: true,
          trId,
          updatedAt,
        },
        [Neo4jLabelEnum.SATREQUEST],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satRequestsRootNode[0].get('n').identity.low,
        satRequestsRootNode[0].get('n').labels,
        { isDeleted: false },
        satRequestNode.identity.low,
        satRequestNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      return { statusCode: 200, result };
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.MULTIPLE_PROCESS_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.TYPE_NOT_EXIST) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.CANNOT_NOT_RETURN_MATERİAL) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.SPARE_SERIAL_NUMBER_COUNT_GREATER_THAN_1_EXCEPTION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        if (error?.status) {
          throw new HttpException(error, error.status);
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }

  async deleteSatRequest(deleteSapSatRequestDto: DeleteSapSatRequestDto, header: any) {
    const trId = generateUuid();
    try {
      const { user } = header;

      let reqLogObj = {
        transactionId: trId,
        activityName: 'Delete Sat Request',
        date: moment().toISOString(true),
        requestBody: deleteSapSatRequestDto,
        type: 'request',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqLogObj));
      console.log(JSON.stringify(reqLogObj));

      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const sapDeleteSatUrl = (await this.configService.get('SAP_URL')) + '/zmm_fm_sat_silme';

      const result = await this.httpService.post(sapDeleteSatUrl, deleteSapSatRequestDto.deleteSapSatRequestArr, {
        authorization: base64data,
        'Application-User': user,
      });
      let deletedRequestMaterials = [];

      let resLogObj = {
        transactionId: trId,
        activityName: 'Delete Sat Request',
        date: moment().toISOString(true),
        requestBody: deleteSapSatRequestDto,
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      for (let index = 0; index < result.EtReturn.length; index++) {
        if (result.EtReturn[index].MessageV2) {
          deletedRequestMaterials.push(result.EtReturn[index].MessageV2);
        }
      }

      return {
        statusCode: 200,
        result,
        documentNo: deleteSapSatRequestDto.deleteSapSatRequestArr[0].Number,
        deletedMaterials: deletedRequestMaterials,
      };
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new WrongClassification({ args: error.response.args });
        }
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUNDV2) {
          throw new NodeNotFound(error.response?.params);
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        if (error?.status) {
          throw new HttpException(error, error.status);
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }
  async createBlockMaterialRequest(createBlockMaterialDto: CreateBlockMaterialDto, header: any) {
    const trId = generateUuid();
    try {
      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const { realm, authorization, user } = header;

      const isCreation = createBlockMaterialDto.createBlockMaterialArr[0].return;
      let Iade;
      let isDeleteOrCreateNodes = [];
      if (isCreation === '') {
        isDeleteOrCreateNodes = createBlockMaterialDto.createBlockMaterialArr.filter((item) => {
          if (item.return === '') {
            return item;
          }
        });
        if (isDeleteOrCreateNodes.length !== createBlockMaterialDto.createBlockMaterialArr.length) {
          throw new HttpException(multiple_process_error({}), 400);
        }
        Iade = '';
      } else {
        isDeleteOrCreateNodes = createBlockMaterialDto.createBlockMaterialArr.filter((item) => {
          if (item.return === 'X') {
            return item;
          }
        });
        if (isDeleteOrCreateNodes.length !== createBlockMaterialDto.createBlockMaterialArr.length) {
          throw new HttpException(multiple_process_error({}), 400);
        }
        Iade = 'X';
      }
      const materialTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      let requestArray = [];
      for (let index = 0; index < createBlockMaterialDto.createBlockMaterialArr.length; index++) {
        const typeNode = materialTypes.find((type) => {
          if (
            type.get('children').properties.type_code ===
              createBlockMaterialDto.createBlockMaterialArr[index].typeCode &&
            type.get('children').properties.superSet === createBlockMaterialDto.createBlockMaterialArr[index].superSet
          ) {
            return type;
          }
        });

        if (!typeNode) {
          throw new HttpException(type_not_exist({}), 400);
        }

        const requestObj = {
          Material: createBlockMaterialDto.createBlockMaterialArr[index].typeCode,
          EntryQnt: createBlockMaterialDto.createBlockMaterialArr[index].quantity,
          EntryUom: typeNode.get('children').properties.unit_code,
          Plant: typeNode.get('children').properties.manufacturing_place,
          StgeLoc: createBlockMaterialDto.createBlockMaterialArr[index].storage,
          Iade,
        };

        requestArray.push(requestObj);
      }
      const finalRequestObj = {
        GoodsmvtHeader: { HeaderTxt: createBlockMaterialDto.headerText },
        GoodsmvtItem: requestArray,
      };

      let reqLogObj = {
        transactionId: trId,
        activityName: 'Block Material Request',
        date: moment().toISOString(true),
        requestBody: finalRequestObj,
        type: 'request',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqLogObj));
      console.log(JSON.stringify(reqLogObj));

      const sapCreateBlockUrl = (await this.configService.get('SAP_URL')) + '/zmm_fm_bloke_stok';
      const result = await this.httpService.post(
        sapCreateBlockUrl,
        { ...finalRequestObj },
        { authorization: base64data, 'Application-User': user },
      );

      let resLogObj = {
        transactionId: trId,
        activityName: 'Block Material Request',
        date: moment().toISOString(true),
        requestBody: finalRequestObj,
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      if (!result.Materialdocument) {
        throw new HttpException(JSON.stringify(result.EtReturn[0].Message), 400);
      }

      const blockRequestsRootNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.BLOCKREQUESTS],
        { isDeleted: false },
        [],
      );
      const updatedAt = moment().toISOString(true);

      const blockRequestNode = await this.neo4jService.createNode(
        {
          etNumber: result.Materialdocument,
          documentNo: createBlockMaterialDto.headerText,
          Matdocumentyear: result.Matdocumentyear,
          headerId: createBlockMaterialDto.headerId,
          isDeleted: false,
          isActive: true,
          updatedAt,
          trId,
        },
        [Neo4jLabelEnum.BLOCKREQUEST],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        blockRequestsRootNode[0].get('n').identity.low,
        blockRequestsRootNode[0].get('n').labels,
        { isDeleted: false },
        blockRequestNode.identity.low,
        blockRequestNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      return {
        statusCode: 200,
        result: 'succesfully added',
        header_text: createBlockMaterialDto.headerText,
        etNumber: result.Materialdocument,
      };
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.MULTIPLE_PROCESS_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.TYPE_NOT_EXIST) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.CANNOT_NOT_RETURN_MATERİAL) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.SPARE_SERIAL_NUMBER_COUNT_GREATER_THAN_1_EXCEPTION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        if (error?.status) {
          throw new HttpException(error, error.status);
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }
  async sapStockInformation(typeCode: any, header: any) {
    try {
      const { user } = header;
      const trId = generateUuid();
      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      let reqLogObj = {
        transactionId: trId,
        activityName: 'Sap Stock Information Request',
        date: moment().toISOString(true),
        requestBody: typeCode,
        type: 'request',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqLogObj));
      console.log(JSON.stringify(reqLogObj));

      const sapStockUrl = (await this.configService.get('SAP_URL')) + '/zmm_fm_stok_bilgi/' + typeCode;
      const result = await this.httpService.get(sapStockUrl, { authorization: base64data, 'Application-User': user });

      let resLogObj = {
        transactionId: trId,
        activityName: 'Sap Stock Information Request',
        date: moment().toISOString(true),
        requestBody: typeCode,
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      if (result.EtStok.length === 0) {
        throw new HttpException(JSON.stringify(result.EtReturn[0].Message), 400);
      }

      return result;
      console.log(result);

      // const login2 = await this.httpService.postForGetCookie(url, body, { Authorization });
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new WrongClassification({ args: error.response.args });
        }
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUNDV2) {
          throw new NodeNotFound(error.response?.params);
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        if (error?.status) {
          throw new HttpException(error, error.status);
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }

  async typeMultipleGet(data: TypeGetDto, header: any) {
    try {
      const { typeGetArray } = data;
      let typeArray = [];
      for (let index = 0; index < typeGetArray.length; index++) {
        const type = await this.findTypeNodeById(
          { id: typeGetArray[index].id, superSet: typeGetArray[index].superSet },
          header,
        );

        typeArray.push(type);
      }
      return typeArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findTypeNodeById(typeGetObject: TypeGetObject, header: any) {
    try {
      const { realm, language, authorization } = header;
      const { id, superSet } = typeGetObject;
      // const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], { key });

      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const wintegrationTypeNode = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        +id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, superSet },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      return wintegrationTypeNode[0].get('children');
    } catch (error) {}
  }
  async createSpareType(createTypeDto: CreateSpareTypeDto, header: any) {
    const trId = generateUuid();
    const { realm, authorization, language } = header;
    let logObj = {
      transactionId: trId,
      activityName: 'Create Spare Type Request',
      date: moment().toISOString(true),
      requestBody: createTypeDto,
      type: 'request',
      integrationType: 'SAP',
    };
    this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(logObj));
    console.log(JSON.stringify(logObj));
    try {
      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      const isTypeAvailable = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPE], {
        isDeleted: false,
        type_code: createTypeDto.type_code,
      });

      if (createTypeDto.delete_sign === 'X') {
        if (!isTypeAvailable.length) {
          throw new HttpException(node_not_foundV2({ no: createTypeDto.type_code }), 400);
        }
        const updatedAt = moment().toISOString(true);
        createTypeDto['updatedAt'] = updatedAt;

        const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
          isDeleted: false,
          code: createTypeDto.product_group_code,
        });

        if (!productGroupCodeNode.length) {
          throw new HttpException(invalid_classification(createTypeDto.product_group_code), 400);
        }
        if (createTypeDto.purchase_group_code) {
          const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.PURCHASINGGROUP],
            {
              isDeleted: false,
              code: createTypeDto.purchase_group_code,
            },
          );

          if (!purchaseGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createTypeDto.purchase_group_code), 400);
          }
        }

        const assetTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
          isTypeAvailable[0].get('n').identity.low,
          isTypeAvailable[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.WD_RELATION,
          { isDeleted: false },
          '',
        );

        if (!assetTypeNode.length) {
          throw new HttpException(node_not_foundV2({ no: createTypeDto.type_code }), 400);
        }

        const typeDeleteUrl =
          (await this.configService.get('DELETE_TYPE_URL')) +
          `/${assetTypeNode[0].get('children').properties.referenceId}`;

        await this.httpService.delete(typeDeleteUrl, { authorization, isExternalRequest: true });

        await this.neo4jService.updateByIdAndFilter(
          assetTypeNode[0].get('children').identity.low,
          assetTypeNode[0].get('children').labels,
          { isDeleted: false },
          [],
          { isDeleted: true },
        );

        isTypeAvailable.forEach(async (type) => {
          await this.neo4jService.updateByIdAndFilter(
            type.get('n').identity.low,
            type.get('n').labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });
        return {
          statusCode: 200,
          message: ` ${createTypeDto.type_code} successfully deleted`,
          type_code: createTypeDto.type_code,
        };
      } else {
        if (isTypeAvailable.length) {
          const updatedAt = moment().toISOString(true);
          createTypeDto['updatedAt'] = updatedAt;

          const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
            isDeleted: false,
            code: createTypeDto.product_group_code,
          });

          if (!productGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createTypeDto.product_group_code), 400);
          }

          if (createTypeDto.purchase_group_code) {
            const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
              [Neo4jLabelEnum.PURCHASINGGROUP],
              {
                isDeleted: false,
                code: createTypeDto.purchase_group_code,
              },
            );

            if (!purchaseGroupCodeNode.length) {
              throw new HttpException(invalid_classification(createTypeDto.purchase_group_code), 400);
            }
          }

          const assetTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
            isTypeAvailable[0].get('n').identity.low,
            isTypeAvailable[0].get('n').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.WD_RELATION,
            { isDeleted: false },
            '',
          );

          const assetTypeGetUrl =
            (await this.configService.get('TYPE_URL')) + `/${assetTypeNode[0].get('children').properties.referenceId}`;
          const getTypeNodeFromAsset = await this.httpService.get(assetTypeGetUrl, { authorization });
          let willUpdateAssetTypeProps = {};
          const typeUpdateUrl =
            (await this.configService.get('UPDATE_TYPE_URL')) +
            `/${assetTypeNode[0].get('children').properties.referenceId}`;
          if (createTypeDto.unit_code !== getTypeNodeFromAsset.properties.measurementUnit) {
            willUpdateAssetTypeProps = { ...willUpdateAssetTypeProps, measurementUnit: createTypeDto.unit_code };
          }

          if (createTypeDto.brand_model_code !== getTypeNodeFromAsset.properties.brandModel) {
            let getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createTypeDto.brand_model_code}`;
            console.log(getAssetClassificationByLabelAndCodeUrl);

            let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });

            if (!brandModelNode.length && Object.keys(brandModelNode).length === 0) {
              const brandModel = await this.createClassification(
                createTypeDto.brand_model_name,
                createTypeDto.brand_model_code,
                '0',
                'BrandModel',
                true,
                header,
              );
              brandModelNode = brandModel;
            }
            willUpdateAssetTypeProps = { ...willUpdateAssetTypeProps, brandModel: createTypeDto.brand_model_code };
          }
          console.log('getAssetNode', getTypeNodeFromAsset);

          if (createTypeDto.model_code !== getTypeNodeFromAsset.properties.modelReference) {
            let getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createTypeDto.model_code}`;
            console.log(getAssetClassificationByLabelAndCodeUrl);

            let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });

            getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createTypeDto.model_code}`;

            const brandModelSubNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });
            console.log('brandsub model node');

            console.log(brandModelSubNode);

            if (!brandModelSubNode.length && Object.keys(brandModelSubNode).length === 0) {
              console.log('buraya girmemeli');

              const brandSubModel = await this.createClassification(
                createTypeDto.model_name,
                createTypeDto.model_code,
                brandModelNode.id,
                'BrandModel',
                false,
                header,
              );
              console.log(brandSubModel);
            }
          }

          if (createTypeDto.type_classification_level_4_code !== getTypeNodeFromAsset.properties.typeCategory) {
            willUpdateAssetTypeProps = {
              ...willUpdateAssetTypeProps,
              typeCategory: createTypeDto.type_classification_level_4_code,
            };
          }
          await this.httpService.patch(
            typeUpdateUrl,
            { ...willUpdateAssetTypeProps, externalNode: true, name: createTypeDto.type_name },
            { authorization, isExternalRequest: true },
          );
          await this.neo4jService.updateByIdAndFilter(
            isTypeAvailable[0].get('n').identity.low,
            isTypeAvailable[0].get('n').labels,
            { isDeleted: false },
            [],
            createTypeDto,
          );
          return {
            type_code: createTypeDto.type_code,
            statusCode: 200,
            message: `${createTypeDto.type_code} successfully updated`,
          };
        } else {
          const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
            isDeleted: false,
            code: createTypeDto.product_group_code,
          });

          if (!productGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createTypeDto.product_group_code), 400);
          }

          if (createTypeDto.purchase_group_code) {
            const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
              [Neo4jLabelEnum.PURCHASINGGROUP],
              {
                isDeleted: false,
                code: createTypeDto.purchase_group_code,
              },
            );

            if (!purchaseGroupCodeNode.length) {
              throw new HttpException(invalid_classification(createTypeDto.purchase_group_code), 400);
            }
          }

          const sapContactEmail = await this.configService.get('SAP_CONTACT');
          let contactUrl = await this.configService.get('CONTACT_URL');

          contactUrl =
            contactUrl + '?page=1&limit=1&searchColumn=email&searchString=' + sapContactEmail + '&searchType=CONTAINS';
          const sapContactNode = await this.httpService.get(contactUrl, { authorization });

          if (!sapContactNode.children?.length) {
            throw new HttpException(node_not_foundV2({ val: sapContactEmail }), 400);
          }
          // const getAssetRootUrl;
          let getAssetClassificationByLabelAndCodeUrl =
            (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
            `/BrandModel/${createTypeDto.brand_model_code}`;
          console.log(getAssetClassificationByLabelAndCodeUrl);

          let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
            authorization,
            language: 'tr',
          });
          console.log(brandModelNode);
          console.log(brandModelNode.length);

          if (!brandModelNode.length && Object.keys(brandModelNode).length === 0) {
            const brandModel = await this.createClassification(
              createTypeDto.brand_model_name,
              createTypeDto.brand_model_code,
              '0',
              'BrandModel',
              true,
              header,
            );
            brandModelNode = brandModel;
          }

          getAssetClassificationByLabelAndCodeUrl =
            (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
            `/BrandModel/${createTypeDto.model_code}`;

          const brandModelSubNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
            authorization,
            language: 'tr',
          });
          console.log(brandModelSubNode);

          if (!brandModelSubNode.length && Object.keys(brandModelSubNode).length === 0) {
            const brandSubModel = await this.createClassification(
              createTypeDto.model_name,
              createTypeDto.model_code,
              brandModelNode.id,
              'BrandModel',
              false,
              header,
            );
            console.log(brandSubModel);
          }
          let typeObject;
          if (createTypeDto.serial_number_required === 'X') {
            typeObject = {
              name: createTypeDto.type_name,
              brandModel: createTypeDto.brand_model_code,
              typeCategory: createTypeDto.type_classification_level_4_code,
              category: '23-99-00-00-00-00-00-00',
              description: '',
              assetType: 'AssetType1', //default olarak sabit
              manufacturer: sapContactNode.children[0].id.toString(),
              createdBy: sapContactNode.children[0].id.toString(),
              warrantyGuarantorParts: sapContactNode.children[0].id.toString(),
              warrantyDurationParts: 0,
              warrantyGuarantorLabor: sapContactNode.children[0].id.toString(),
              warrantyDurationLabor: 0,
              warrantyDurationUnit: 'DurationUnit7', //default olarak yıl
              replacementCost: 0,
              expectedLife: 0,
              durationUnit: 'DurationUnit7', //default olarak yıl
              nominalLength: 0,
              nominalWidth: 0,
              nominalHeight: 0,
              modelReference: createTypeDto.model_code,
              modelNo: createTypeDto.model_name,
              externalNode: true,
              measurementUnit: createTypeDto.unit_code,
              superSet: 'Component',
              trId,
            };
          } else {
            typeObject = {
              name: createTypeDto.type_name,
              brandModel: createTypeDto.brand_model_code,
              typeCategory: createTypeDto.type_classification_level_4_code,
              category: '23-99-00-00-00-00-00-00',
              description: '',
              assetType: 'AssetType1', //default olarak sabit
              manufacturer: sapContactNode.children[0].id.toString(),
              createdBy: sapContactNode.children[0].id.toString(),
              warrantyGuarantorParts: sapContactNode.children[0].id.toString(),
              warrantyDurationParts: 0,
              warrantyGuarantorLabor: sapContactNode.children[0].id.toString(),
              warrantyDurationLabor: 0,
              warrantyDurationUnit: 'DurationUnit7', //default olarak yıl
              replacementCost: 0,
              expectedLife: 0,
              durationUnit: 'DurationUnit7', //default olarak yıl
              nominalLength: 0,
              nominalWidth: 0,
              nominalHeight: 0,
              modelReference: createTypeDto.model_code,
              modelNo: createTypeDto.model_name,
              measurementUnit: createTypeDto.unit_code,
              externalNode: true,
              superSet: 'Spare',
              trId,
            };
          }

          const createTypeUrl = await this.configService.get('CREATE_TYPE_URL');

          const createdTypeNode = await this.httpService.post(createTypeUrl, { ...typeObject }, { authorization });
          console.log(createdTypeNode);

          createTypeDto['type'] = createdTypeNode.id;
          const finalObjectArray = avaiableCreateVirtualPropsGetter(
            createTypeDto,
            typeCreateKafkaTopicArray,
            typeVirtualProps,
          );
          console.log(finalObjectArray);

          delete createTypeDto['type'];
          const typeEntity = new TypeEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(typeEntity, createTypeDto);
          if (createTypeDto.serial_number_required === 'X') {
            wintegrationTypeObject['superSet'] = 'Component';
          } else {
            wintegrationTypeObject['superSet'] = 'Spare';
          }
          wintegrationTypeObject['currency'] = 'TRY';
          wintegrationTypeObject['trId'] = trId;
          const typeNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.TYPE]);
          const typeUrl = `${process.env.TYPE_URL}/${createdTypeNode.id}`;
          const winregrationTypeUrl = `${process.env.WINTEGRATION_TYPE_URL}`;

          await this.virtualNodeHandler.createVirtualNode(
            { identifier: typeNode.identity.low, label: typeNode.labels },
            winregrationTypeUrl,
            finalObjectArray,
            header,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootNode[0].get('n').identity.low,
            rootNode[0].get('n').labels,
            { isDeleted: false },
            typeNode.identity.low,
            typeNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        return {
          type_code: createTypeDto.type_code,
          statusCode: 200,
          message: `${createTypeDto.type_code} successfully created`,
        };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error.response);
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new WrongClassification({ args: error.response.args });
        }
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUNDV2) {
          throw new NodeNotFound(error.response?.params);
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        if (error?.status) {
          if (error.response?.message) {
            throw new HttpException({ message: error.response?.message, statusCode: error.status }, error.status);
          } else {
            throw new HttpException(error, error.status);
          }
        } else {
          throw new HttpException(error, 500);
        }
      }
    }
  }
  async createResourceType(createResourceTypeDto: CreateResourceTypeDto, header: any) {
    const trId = generateUuid();
    let logObj = {
      transactionId: trId,
      activityName: 'Create Resource Type Request',
      date: moment().toISOString(true),
      requestBody: createResourceTypeDto,
      type: 'request',
      integrationType: 'SAP',
    };
    this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(logObj));
    console.log(JSON.stringify(logObj));
    const { realm, authorization, language } = header;
    try {
      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      const isTypeAvailable = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPE], {
        isDeleted: false,
        type_code: createResourceTypeDto.type_code,
      });

      if (createResourceTypeDto.delete_sign === 'X') {
        if (!isTypeAvailable.length) {
          throw new HttpException(node_not_foundV2({ no: createResourceTypeDto.type_code }), 400);
        }
        const updatedAt = moment().toISOString(true);
        createResourceTypeDto['updatedAt'] = updatedAt;

        const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
          isDeleted: false,
          code: createResourceTypeDto.product_group_code,
        });

        if (!productGroupCodeNode.length) {
          throw new HttpException(invalid_classification(createResourceTypeDto.product_group_code), 400);
        }

        if (createResourceTypeDto.purchase_group_code) {
          const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.PURCHASINGGROUP],
            {
              isDeleted: false,
              code: createResourceTypeDto.purchase_group_code,
            },
          );

          if (!purchaseGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createResourceTypeDto.purchase_group_code), 400);
          }
        }

        const assetTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
          isTypeAvailable[0].get('n').identity.low,
          isTypeAvailable[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.WD_RELATION,
          { isDeleted: false },
          '',
        );

        if (!assetTypeNode.length) {
          throw new HttpException(node_not_foundV2({ no: createResourceTypeDto.type_code }), 400);
        }
        const typeDeleteUrl =
          (await this.configService.get('DELETE_TYPE_URL')) +
          `/${assetTypeNode[0].get('children').properties.referenceId}`;

        await this.httpService.delete(typeDeleteUrl, { authorization, isExternalRequest: true });

        await this.neo4jService.updateByIdAndFilter(
          assetTypeNode[0].get('children').identity.low,
          assetTypeNode[0].get('children').labels,
          { isDeleted: false },
          [],
          { isDeleted: true },
        );

        isTypeAvailable.forEach(async (type) => {
          await this.neo4jService.updateByIdAndFilter(
            type.get('n').identity.low,
            type.get('n').labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });
        return {
          statusCode: 200,
          message: ` ${createResourceTypeDto.type_code} successfully deleted`,
          type_code: createResourceTypeDto.type_code,
        };
      } else {
        if (isTypeAvailable.length) {
          const updatedAt = moment().toISOString(true);
          createResourceTypeDto['updatedAt'] = updatedAt;

          const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
            isDeleted: false,
            code: createResourceTypeDto.product_group_code,
          });

          if (!productGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createResourceTypeDto.product_group_code), 400);
          }

          if (createResourceTypeDto.purchase_group_code) {
            const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
              [Neo4jLabelEnum.PURCHASINGGROUP],
              {
                isDeleted: false,
                code: createResourceTypeDto.purchase_group_code,
              },
            );

            if (!purchaseGroupCodeNode.length) {
              throw new HttpException(invalid_classification(createResourceTypeDto.purchase_group_code), 400);
            }
          }

          const assetTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
            isTypeAvailable[0].get('n').identity.low,
            isTypeAvailable[0].get('n').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.WD_RELATION,
            { isDeleted: false },
            '',
          );
          const assetTypeGetUrl =
            (await this.configService.get('TYPE_URL')) + `/${assetTypeNode[0].get('children').properties.referenceId}`;
          const getTypeNodeFromAsset = await this.httpService.get(assetTypeGetUrl, { authorization });
          let willUpdateAssetTypeProps = {};
          const typeUpdateUrl =
            (await this.configService.get('UPDATE_TYPE_URL')) +
            `/${assetTypeNode[0].get('children').properties.referenceId}`;
          if (createResourceTypeDto.unit_code !== getTypeNodeFromAsset.properties.measurementUnit) {
            willUpdateAssetTypeProps = {
              ...willUpdateAssetTypeProps,
              measurementUnit: createResourceTypeDto.unit_code,
            };
          }

          if (createResourceTypeDto.brand_model_code !== getTypeNodeFromAsset.properties.brandModel) {
            let getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createResourceTypeDto.brand_model_code}`;
            console.log(getAssetClassificationByLabelAndCodeUrl);

            let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });

            if (!brandModelNode.length && Object.keys(brandModelNode).length === 0) {
              const brandModel = await this.createClassification(
                createResourceTypeDto.brand_model_name,
                createResourceTypeDto.brand_model_code,
                '0',
                'BrandModel',
                true,
                header,
              );
              brandModelNode = brandModel;
            }

            willUpdateAssetTypeProps = {
              ...willUpdateAssetTypeProps,
              brandModel: createResourceTypeDto.brand_model_code,
            };
          }

          if (createResourceTypeDto.model_code !== getTypeNodeFromAsset.properties.modelReference) {
            let getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createResourceTypeDto.brand_model_code}`;
            console.log(getAssetClassificationByLabelAndCodeUrl);

            let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });

            getAssetClassificationByLabelAndCodeUrl =
              (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
              `/BrandModel/${createResourceTypeDto.model_code}`;

            const brandModelSubNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
              authorization,
              language: 'tr',
            });
            if (!brandModelSubNode.length && Object.keys(brandModelSubNode).length === 0) {
              const brandSubModel = await this.createClassification(
                createResourceTypeDto.model_name,
                createResourceTypeDto.model_code,
                brandModelNode.id,
                'BrandModel',
                false,
                header,
              );
              console.log(brandSubModel);
            }
          }

          await this.httpService.patch(
            typeUpdateUrl,
            { ...willUpdateAssetTypeProps, externalNode: true, name: createResourceTypeDto.type_name },
            { authorization, isExternalRequest: true },
          );

          await this.neo4jService.updateByIdAndFilter(
            isTypeAvailable[0].get('n').identity.low,
            isTypeAvailable[0].get('n').labels,
            { isDeleted: false },
            [],
            createResourceTypeDto,
          );
          return {
            type_code: createResourceTypeDto.type_code,
            statusCode: 200,
            message: `${createResourceTypeDto.type_code} successfully updated`,
          };
        } else {
          const productGroupCodeNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.GOODSGROUP], {
            isDeleted: false,
            code: createResourceTypeDto.product_group_code,
          });

          if (!productGroupCodeNode.length) {
            throw new HttpException(invalid_classification(createResourceTypeDto.product_group_code), 400);
          }

          if (createResourceTypeDto.purchase_group_code) {
            const purchaseGroupCodeNode = await this.neo4jService.findByLabelAndFilters(
              [Neo4jLabelEnum.PURCHASINGGROUP],
              {
                isDeleted: false,
                code: createResourceTypeDto.purchase_group_code,
              },
            );

            if (!purchaseGroupCodeNode.length) {
              throw new HttpException(invalid_classification(createResourceTypeDto.purchase_group_code), 400);
            }
          }

          const sapContactEmail = await this.configService.get('SAP_CONTACT');
          let contactUrl = await this.configService.get('CONTACT_URL');

          contactUrl =
            contactUrl + '?page=1&limit=1&searchColumn=email&searchString=' + sapContactEmail + '&searchType=CONTAINS';
          const sapContactNode = await this.httpService.get(contactUrl, { authorization });

          if (!sapContactNode.children?.length) {
            throw new HttpException(node_not_foundV2({ val: sapContactEmail }), 400);
          }
          let getAssetClassificationByLabelAndCodeUrl =
            (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
            `/BrandModel/${createResourceTypeDto.brand_model_code}`;
          console.log(getAssetClassificationByLabelAndCodeUrl);

          let brandModelNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
            authorization,
            language,
          });
          console.log(brandModelNode);
          console.log(brandModelNode.length);

          if (!brandModelNode.length && Object.keys(brandModelNode).length === 0) {
            console.log('niye buradasın');

            const brandModel = await this.createClassification(
              createResourceTypeDto.brand_model_name,
              createResourceTypeDto.brand_model_code,
              '0',
              'BrandModel',
              true,
              header,
            );
            brandModelNode = brandModel;
          }

          getAssetClassificationByLabelAndCodeUrl =
            (await this.configService.get('GET_ASSET_CLASSIFICATION_BY_LABEL_AND_CODE_URL')) +
            `/BrandModel/${createResourceTypeDto.model_code}`;

          const brandModelSubNode = await this.httpService.get(getAssetClassificationByLabelAndCodeUrl, {
            authorization,
            language,
          });
          if (!brandModelSubNode.length && Object.keys(brandModelSubNode).length === 0) {
            const brandSubModel = await this.createClassification(
              createResourceTypeDto.model_name,
              createResourceTypeDto.model_code,
              brandModelNode.id,
              'BrandModel',
              false,
              header,
            );
            console.log(brandSubModel);
          }

          const typeObject = {
            name: createResourceTypeDto.type_name,
            brandModel: createResourceTypeDto.brand_model_code,
            typeCategory: '10-99-00-00-00',
            category: '23-99-00-00-00-00-00-00',
            description: '',
            assetType: 'AssetType1', //default olarak sabit
            manufacturer: sapContactNode.children[0].id.toString(),
            createdBy: sapContactNode.children[0].id.toString(),
            warrantyGuarantorParts: sapContactNode.children[0].id.toString(),
            warrantyDurationParts: 0,
            warrantyGuarantorLabor: sapContactNode.children[0].id.toString(),
            warrantyDurationLabor: 0,
            warrantyDurationUnit: 'DurationUnit7', //default olarak yıl
            replacementCost: 0,
            expectedLife: 0,
            durationUnit: 'DurationUnit7', //default olarak yıl
            nominalLength: 0,
            nominalWidth: 0,
            nominalHeight: 0,
            modelReference: createResourceTypeDto.model_code,
            modelNo: createResourceTypeDto.model_name,
            measurementUnit: createResourceTypeDto.unit_code,
            externalNode: true,
            superSet: 'Resource',
          };

          const createTypeUrl = await this.configService.get('CREATE_TYPE_URL');

          const createdTypeNode = await this.httpService.post(createTypeUrl, { ...typeObject }, { authorization });

          createResourceTypeDto['type'] = createdTypeNode.id;
          const finalObjectArray = avaiableCreateVirtualPropsGetter(
            createResourceTypeDto,
            typeCreateKafkaTopicArray,
            typeVirtualProps,
          );

          delete createResourceTypeDto['type'];
          const typeEntity = new TypeEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(typeEntity, createResourceTypeDto);
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['superSet'] = 'Resource';
          wintegrationTypeObject['currency'] = 'TRY';
          const typeNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.TYPE]);
          const typeUrl = `${process.env.TYPE_URL}/${createdTypeNode.id}`;
          const winregrationTypeUrl = `${process.env.WINTEGRATION_TYPE_URL}`;

          await this.virtualNodeHandler.createVirtualNode(
            { identifier: typeNode.identity.low, label: typeNode.labels, trId },
            winregrationTypeUrl,
            finalObjectArray,
            header,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootNode[0].get('n').identity.low,
            rootNode[0].get('n').labels,
            { isDeleted: false },
            typeNode.identity.low,
            typeNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          return {
            type_code: createResourceTypeDto.type_code,
            statusCode: 200,
            message: ` ${createResourceTypeDto.type_code} successfully created`,
          };
        }
      }
    } catch (error) {
      console.log(error);
      const code = error.response?.code;
      console.log(error.response);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new WrongClassification({ args: error.response.args });
        }
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUNDV2) {
          throw new NodeNotFound(error.response?.params);
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //uygun bir vakitte refactor edilecek!!!!!!!!!!!!!!
  async createMaterial(createMaterialDto: CreateMaterialDto, header: any) {
    const trId = generateUuid();
    let logObj = {
      transactionId: trId,
      activityName: 'Create Resource Type Request',
      date: moment().toISOString(true),
      requestBody: createMaterialDto,
      type: 'request',
      integrationType: 'SAP',
    };
    this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(logObj));
    console.log(JSON.stringify(logObj));
    try {
      const { realm, authorization } = header;

      const materialTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.WD_RELATION,
        { isDeleted: false },
        1,
      );
      const rootSparesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SPARES], {
        isDeleted: false,
        realm,
      });
      const rootResourcesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.RESOURCES], {
        isDeleted: false,
        realm,
      });
      const rootComponentsNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENTS], {
        isDeleted: false,
        realm,
      });
      const isCreation = createMaterialDto.createMaterialArr[0].return;
      let isDeleteOrCreateNodes = [];

      let wareHouseCodes = createMaterialDto.createMaterialArr.map((wareHouseCode) => {
        return wareHouseCode.wareHouseCode;
      });
      wareHouseCodes = [...new Set(wareHouseCodes)];

      const wareHousesObject = wareHouseCodes.map((wareHouse) => {
        const obj = {
          neo4jQuery: { page: 1, limit: 1 },
          searchParams: {
            searchColumn: 'wareHouseCode',
            searchString: wareHouse,
            searchType: CONTAINS,
          },
        };
        return obj;
      });

      const multiWareHouseUrl = await this.configService.get('MULTI_WAREHOUSE_URL');
      console.log(multiWareHouseUrl);

      const wareHouses = await this.httpService.post(
        multiWareHouseUrl,
        { getArray: wareHousesObject },
        { authorization },
      );

      const spareDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
        if (item.material_type_code === SpareTypeEnum.SPARE && !item.serial_number) {
          return item;
        }
      });

      const sapContactEmail = await this.configService.get('SAP_CONTACT');
      let contactUrl = await this.configService.get('CONTACT_URL');

      contactUrl =
        contactUrl + '?page=1&limit=1&searchColumn=email&searchString=' + sapContactEmail + '&searchType=CONTAINS';
      const sapContactNode = await this.httpService.get(contactUrl, { authorization });

      if (isCreation === '') {
        isDeleteOrCreateNodes = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.return === '') {
            return item;
          }
        });
        if (isDeleteOrCreateNodes.length !== createMaterialDto.createMaterialArr.length) {
          throw new HttpException(multiple_process_error({}), 400);
        }
        // const spareDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
        //   if (item.material_type_code === SpareTypeEnum.SPARE && !item.serial_number) {
        //     return item;
        //   }
        // });

        const componentDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === SpareTypeEnum.SPARE && item.serial_number && item.count === 1) {
            return item;
          }
        });

        const resourceDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === ResourceTypeEnum.RESOURCE) {
            return item;
          }
        });

        const exceptionDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === SpareTypeEnum.SPARE && item.serial_number && item.count > 1) {
            return item;
          }
        });

        if (exceptionDtoArray.length > 0) {
          throw new HttpException(exception_array_handled(), 400);
        }
        // let wareHouseCodes = createMaterialDto.createMaterialArr.map((wareHouseCode) => {
        //   return wareHouseCode.wareHouseCode;
        // });
        // wareHouseCodes = [...new Set(wareHouseCodes)];

        // const wareHousesObject = wareHouseCodes.map((wareHouse) => {
        //   const obj = {
        //     neo4jQuery: { page: 1, limit: 1 },
        //     searchParams: {
        //       searchColumn: 'wareHouseCode',
        //       searchString: wareHouse,
        //       searchType: CONTAINS,
        //     },
        //   };
        //   return obj;
        // });

        // const multiWareHouseUrl = await this.configService.get('MULTI_WAREHOUSE_URL');
        // console.log(multiWareHouseUrl);

        // const wareHouses = await this.httpService.post(
        //   multiWareHouseUrl,
        //   { getArray: wareHousesObject },
        //   { authorization },
        // );

        // if (wareHouses[0]?.children.length !== wareHouseCodes.length) {
        //   throw new HttpException('some of warehouses missing', 400);
        // }
        const assetCreateSpareNodeDto = [];
        const wintegrationCreateSpareNodeDto = [];
        const wintegrationUpdateSpareNodeDto = [];
        const assetUpdateSpareNodesInfo = [];
        const wintegrationSpareNodesInfo = [];

        const assetCreateComponentNodeDto = [];
        const wintegrationCreateComponentNodeDto = [];

        const assetCreateResourceNodeDto = [];
        const wintegrationCreateResourceNodeDto = [];
        const assetUpdateResourceNodesInfo = [];
        const wintegrationUpdateResourceNodeDto = [];
        const wintegrationResourceNodesInfo = [];
        if (!spareDtoArray.length && !resourceDtoArray.length && !componentDtoArray.length) {
          throw new HttpException('cannot find any spare or resources in request', 400);
        }
        // const sapContactEmail = await this.configService.get('SAP_CONTACT');
        // let contactUrl = await this.configService.get('CONTACT_URL');

        // contactUrl =
        //   contactUrl + '?page=1&limit=1&searchColumn=email&searchString=' + sapContactEmail + '&searchType=CONTAINS';
        // const sapContactNode = await this.httpService.get(contactUrl, { authorization });

        const createComponentUrl = await this.configService.get('CREATE_COMPONENT_URL');
        const createSpareUrl = await this.configService.get('CREATE_SPARE_URL');
        const createResourceUrl = await this.configService.get('CREATE_RESOURCE_URL');
        const updateSpareUrl = await this.configService.get('UPDATE_SPARE_URL');
        const updateResourceUrl = await this.configService.get('UPDATE_RESOURCE_URL');
        const addSpareAmountToWareHouse = await this.configService.get('ADD_SPARE_AMOUNT_TO_WAREHOUSE');

        if (!rootSparesNode.length || !rootResourcesNode.length) {
          throw new HttpException(wrong_parent_error({}), 400);
        }
        for (let index = 0; index < spareDtoArray.length; index++) {
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === spareDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({ no: spareDtoArray[index].type_code }), 400);
          }
          const AssetSpareNode = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          const nodeWareHouse = wareHouses[0]?.children.filter((wareHouse) => {
            if (wareHouse.wareHouseCode === spareDtoArray[index].wareHouseCode) {
              return wareHouse;
            }
          });
          // if (!nodeWareHouse || !nodeWareHouse.length) {
          //   throw new HttpException(warehouse_not_exist({ no: spareDtoArray[index].wareHouseCode }), 400);
          // }
          if (AssetSpareNode[0]?.get('children')) {
            const spareBody = {
              id: AssetSpareNode[0]?.get('children').properties.referenceId.toString(),
              labels: AssetSpareNode[0]?.get('children').properties.referenceLabel,
            };
            const newData = {};
            newData['structureType'] = 'wareHouse';
            newData['structure'] = { id: nodeWareHouse[0].id, label: ['WareHouse'] };
            newData['count'] = spareDtoArray[index].count;
            newData['supplier'] = sapContactNode.children[0].id.toString();
            newData['externalNode'] = true;
            spareBody['newData'] = newData;

            assetUpdateSpareNodesInfo.push(spareBody);
            wintegrationUpdateSpareNodeDto.push(spareDtoArray[index]);
            wintegrationSpareNodesInfo.push(AssetSpareNode[0]?.get('children'));
          } else {
            // const nodeWareHouse = wareHouses[0]?.children.filter((wareHouse) => {
            //   if (wareHouse.wareHouseCode === spareDtoArray[index].wareHouseCode) {
            //     return wareHouse;
            //   }
            // });
            // if (!nodeWareHouse || !nodeWareHouse.length) {
            //   throw new HttpException(warehouse_not_exist({ no: spareDtoArray[index].wareHouseCode }), 400);
            // }
            const spareObject = {
              name:
                typeNode.get('parent').properties.model_name + ' ' + typeNode.get('parent').properties.brand_model_name,
              structure: { id: nodeWareHouse[0].id.toString(), label: ['WareHouse'] },
              structureType: 'WareHouse',
              creatorId: sapContactNode.children[0].id.toString(),
              category: 'SpareType7',
              supplier: sapContactNode.children[0].id.toString(),
              parentId: typeNode.get('children').properties.referenceId, //dtodan gelecek
              description: '',
              setNumber: '',
              partNumber: '',
              count: spareDtoArray[index].count, //dtodan gelecek
              tagNumber: '',
              tag: ['Sap'],
              externalNode: true,
              unit: typeNode.get('parent').properties.unit_code,
              trId,
            };
            assetCreateSpareNodeDto.push(spareObject);
            wintegrationCreateSpareNodeDto.push(spareDtoArray[index]);
          }
        }
        let createdSpareNode = [];
        if (assetCreateSpareNodeDto.length) {
          createdSpareNode = await this.httpService.post(
            createSpareUrl,
            { createSpareArr: assetCreateSpareNodeDto },
            { authorization },
          );
        }

        const getAllSpareUrl = await this.configService.get('GET_ALL_SPARE_URL');

        let getSpareNodesFromAsset = [];
        if (assetUpdateSpareNodesInfo.length) {
          getSpareNodesFromAsset = await this.httpService.post(
            getAllSpareUrl,
            { spareGetArray: assetUpdateSpareNodesInfo },
            { authorization },
          );
        }

        //handle created spare nodes in asset microsevices
        for (let index = 0; index < createdSpareNode.length; index++) {
          const spareEntity = new SpareEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(spareEntity, wintegrationCreateSpareNodeDto[index]);
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const spareNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.SPARE]);
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === spareNode.properties.type_code) {
              return type;
            }
          });

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootSparesNode[0].get('n').identity.low,
            rootSparesNode[0].get('n').labels,
            { isDeleted: false },
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          const spareUrl = await this.configService.get('SPARE_URL');
          const spareUrlForSpesific = spareUrl + `/${createdSpareNode[index].id}`;
          const winregrationSpareUrl = `${process.env.WINTEGRATION_TYPE_URL}/${spareNode.id}`;

          const virtualNode = new VirtualNode();

          virtualNode['url'] = spareUrlForSpesific;
          virtualNode['urlType'] = 'GET';
          virtualNode['referenceId'] = createdSpareNode[index].id;
          virtualNode['referenceLabel'] = createdSpareNode[index].labels;
          virtualNode['type'] = 'spare';
          virtualNode['virtualPropertyField'] = 'name';
          virtualNode['name'] = createdSpareNode[index].spareProperties['name'];
          virtualNode['trId'] = trId;

          const createdVirtualNode = await this.neo4jService.createNode(virtualNode, ['Spare', 'Virtual']);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'ASSET_SPARE_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'PARENT_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          const itemKafkaObject: CreateKafkaObject = {
            parentId: createdSpareNode[index].id,
            parentLabel: createdSpareNode[index].labels,
            referenceId: spareNode.identity.low,
            referenceLabel: spareNode.labels,
            url: winregrationSpareUrl,
            relationName: 'WD_SPARE_OF',
            virtualNodeLabels: createdSpareNode[index].labels,
            virtualPropertyFieldForTargetDatabase: 'type_code',
            name: spareNode.properties['type_code'],
            trId,
          };

          await this.kafkaService.producerSendMessage(
            'createSpareRelationFromWintegration',
            JSON.stringify(itemKafkaObject),
          );
        }
        //handle update spare nodes in asset and wintegration microsevices
        // for (let index = 0; index < getSpareNodesFromAsset.length; index++) {
        //   assetUpdateSpareNodesInfo[index]['structure'] = newData;
        //   structure: { id: nodeWareHouse.id.toString(), label: ['WareHouse'] },

        //   let count = getSpareNodesFromAsset[index].properties.count + wintegrationUpdateSpareNodeDto[index].count;
        //   const newData = { count };
        //   assetUpdateSpareNodesInfo[index]['newData'] = newData;
        // }

        let updatedSpareNodes = [];
        if (assetUpdateSpareNodesInfo.length) {
          updatedSpareNodes = await this.httpService.patch(
            updateSpareUrl,
            { updateSpareArr: assetUpdateSpareNodesInfo },
            { authorization },
          );
        }

        // let updatedSpareNodes = [];
        // if (assetUpdateSpareNodesInfo.length) {
        //   updatedSpareNodes = await this.httpService.post(
        //     addSpareAmountToWareHouse,
        //     { updateSpareArr: assetUpdateSpareNodesInfo },
        //     { authorization },
        //   );
        // }

        for (let index = 0; index < updatedSpareNodes.length; index++) {
          const updatedNode = updatedSpareNodes[index];

          const spareEntity = new SpareEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(spareEntity, wintegrationUpdateSpareNodeDto[index]);
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const spareNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.SPARE]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootSparesNode[0].get('n').identity.low,
            rootSparesNode[0].get('n').labels,
            { isDeleted: false },
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            wintegrationSpareNodesInfo[index].identity.low,
            wintegrationSpareNodesInfo[index].labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        //-------------------------create and update Resources----------------------------

        for (let index = 0; index < resourceDtoArray.length; index++) {
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === resourceDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({ no: resourceDtoArray[index].type_code }), 400);
          }

          const assetResourceNode = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          //if type has any resource instanca it will update the node
          if (assetResourceNode[0]?.get('children')) {
            const resourceBody = { id: assetResourceNode[0]?.get('children').properties.referenceId.toString() };
            assetUpdateResourceNodesInfo.push(resourceBody);
            wintegrationUpdateResourceNodeDto.push(resourceDtoArray[index]);
            wintegrationResourceNodesInfo.push(assetResourceNode[0]?.get('children'));
          } else {
            const nodeWareHouse = wareHouses[0]?.children.filter((wareHouse) => {
              if (wareHouse.wareHouseCode === resourceDtoArray[index].wareHouseCode) {
                return wareHouse;
              }
            });
            if (!nodeWareHouse || !nodeWareHouse.length) {
              throw new HttpException(warehouse_not_exist({ no: resourceDtoArray[index].wareHouseCode }), 400);
            }

            const resourceObject = {
              name:
                typeNode.get('parent').properties.model_name + ' ' + typeNode.get('parent').properties.brand_model_name,
              structure: { id: nodeWareHouse[0].id.toString(), label: ['WareHouse'] },
              structureType: 'WareHouse',
              creatorId: sapContactNode.children[0].id.toString(),
              category: 'ResourceType2',
              description: '',
              count: resourceDtoArray[index].count,
              unit: typeNode.get('parent').properties.unit_code,
              tag: ['Sap'],
              externalNode: true,
              trId,
            };

            assetCreateResourceNodeDto.push(resourceObject);
            wintegrationCreateResourceNodeDto.push(resourceDtoArray[index]);
          }
        }
        let createdResourceNode = [];
        console.log(assetCreateResourceNodeDto);

        if (assetCreateResourceNodeDto.length) {
          createdResourceNode = await this.httpService.post(
            createResourceUrl,
            { items: assetCreateResourceNodeDto },
            { authorization },
          );
        }

        //handle created spare nodes in asset microsevices
        for (let index = 0; index < createdResourceNode.length; index++) {
          const resourceEntity = new ResourceEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(
            resourceEntity,
            wintegrationCreateResourceNodeDto[index],
          );
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const resourceNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.RESOURCE]);
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === resourceNode.properties.type_code) {
              return type;
            }
          });

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootResourcesNode[0].get('n').identity.low,
            rootResourcesNode[0].get('n').labels,
            { isDeleted: false },
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          const resourceUrl = await this.configService.get('RESOURCE_URL');
          const resourceUrlForSpesific = resourceUrl + `/${createdResourceNode[index].id}`;
          const winregrationResourceUrl = `${process.env.WINTEGRATION_TYPE_URL}/${resourceNode.id}`;

          const virtualNode = new VirtualNode();

          virtualNode['url'] = resourceUrlForSpesific;
          virtualNode['urlType'] = 'GET';
          virtualNode['referenceId'] = createdResourceNode[index].id;
          virtualNode['referenceLabel'] = createdResourceNode[index].labels;
          virtualNode['type'] = 'resource';
          virtualNode['virtualPropertyField'] = 'name';
          virtualNode['name'] = createdResourceNode[index].properties['name'];
          virtualNode['trId'] = trId;

          const createdVirtualNode = await this.neo4jService.createNode(virtualNode, ['Resource', 'Virtual']);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'ASSET_RESOURCE_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'PARENT_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          const itemKafkaObject: CreateKafkaObject = {
            parentId: createdResourceNode[index].id,
            parentLabel: createdResourceNode[index].labels,
            referenceId: resourceNode.identity.low,
            referenceLabel: resourceNode.labels,
            url: winregrationResourceUrl,
            relationName: 'WD_RESOURCE_OF',
            virtualNodeLabels: createdResourceNode[index].labels,
            virtualPropertyFieldForTargetDatabase: 'type_code',
            name: resourceNode.properties['type_code'],
            trId,
          };

          await this.kafkaService.producerSendMessage('createResourceRelation', JSON.stringify(itemKafkaObject));
        }

        const getAllResourceUrl = await this.configService.get('GET_ALL_RESOURCE_URL');
        let getResourceNodesFromAsset = [];
        if (assetUpdateResourceNodesInfo.length) {
          getResourceNodesFromAsset = await this.httpService.post(
            getAllResourceUrl,
            { resourceGetArray: assetUpdateResourceNodesInfo },
            { authorization },
          );
        }

        //handle update spare nodes in asset and wintegration microsevices
        for (let index = 0; index < getResourceNodesFromAsset.length; index++) {
          let count =
            getResourceNodesFromAsset[index].properties.count + wintegrationUpdateResourceNodeDto[index].count;
          const newData = { count };
          assetUpdateResourceNodesInfo[index]['newData'] = newData;
        }
        let updatedResourceNodes = [];
        if (assetUpdateResourceNodesInfo.length) {
          updatedResourceNodes = await this.httpService.patch(
            updateResourceUrl,
            { updateResourceArr: assetUpdateResourceNodesInfo },
            { authorization },
          );
        }

        for (let index = 0; index < updatedResourceNodes.length; index++) {
          updatedResourceNodes[index];

          const resourceEntity = new ResourceEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(
            resourceEntity,
            wintegrationUpdateResourceNodeDto[index],
          );
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const resourceNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.RESOURCE]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootResourcesNode[0].get('n').identity.low,
            rootResourcesNode[0].get('n').labels,
            { isDeleted: false },
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            wintegrationResourceNodesInfo[index].identity.low,
            wintegrationResourceNodesInfo[index].labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        //-------------------------create Components ----------------------------

        for (let index = 0; index < componentDtoArray.length; index++) {
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === componentDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({ no: componentDtoArray[index].type_code }), 400);
          }

          const nodeWareHouse = wareHouses[0]?.children.filter((wareHouse) => {
            if (wareHouse.wareHouseCode === componentDtoArray[index].wareHouseCode) {
              return wareHouse;
            }
          });
          if (!nodeWareHouse || !nodeWareHouse.length) {
            throw new HttpException(warehouse_not_exist({ no: componentDtoArray[index].wareHouseCode }), 400);
          }

          const componentObject = {
            name:
              typeNode.get('parent').properties.model_name + ' ' + typeNode.get('parent').properties.brand_model_name,
            structure: { id: nodeWareHouse[0].id.toString(), label: ['WareHouse'] },
            structureType: 'WareHouse',
            createdBy: sapContactNode.children[0].id.toString(),
            parentId: typeNode.get('children').properties.referenceId,
            description: '',
            serialNo: componentDtoArray[index].serial_number,
            installationDate: moment().toISOString(true),
            warrantyStartDate: moment().toISOString(true),
            tagNumber: '',
            barCode: '',
            assetIdentifier: '',
            warrantyGuarantorParts: sapContactNode.children[0].id.toString(),
            warrantyDurationParts: 0,
            warrantyGuarantorLabor: sapContactNode.children[0].id.toString(),
            warrantyDurationLabor: 0,
            warrantyDurationUnit: 'DurationUnit7',
            tag: ['Sap'],
            count: 1,
            externalNode: true,
            trId,
          };

          assetCreateComponentNodeDto.push(componentObject);
          wintegrationCreateComponentNodeDto.push(componentDtoArray[index]);
        }

        let createdComponentNode = [];
        if (assetCreateComponentNodeDto.length) {
          createdComponentNode = await this.httpService.post(
            createComponentUrl,
            { items: assetCreateComponentNodeDto },
            { authorization },
          );
        }

        //handle created spare nodes in asset microsevices
        for (let index = 0; index < createdComponentNode.length; index++) {
          const componentEntity = new ComponentEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(
            componentEntity,
            wintegrationCreateComponentNodeDto[index],
          );
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const componentNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.COMPONENT]);
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === componentNode.properties.type_code) {
              return type;
            }
          });

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootComponentsNode[0].get('n').identity.low,
            rootComponentsNode[0].get('n').labels,
            { isDeleted: false },
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          const componentUrl = await this.configService.get('COMPONENT_URL');
          const resourceUrlForSpesific = componentUrl + `/${createdComponentNode[index].id}`;
          const winregrationResourceUrl = `${process.env.WINTEGRATION_TYPE_URL}/${componentNode.id}`;

          const virtualNode = new VirtualNode();

          virtualNode['url'] = resourceUrlForSpesific;
          virtualNode['urlType'] = 'GET';
          virtualNode['referenceId'] = createdComponentNode[index].id;
          virtualNode['referenceLabel'] = createdComponentNode[index].labels;
          virtualNode['type'] = 'component';
          virtualNode['virtualPropertyField'] = 'name';
          virtualNode['name'] = createdComponentNode[index].properties['name'];
          virtualNode['trId'] = trId;

          const createdVirtualNode = await this.neo4jService.createNode(virtualNode, ['Component', 'Virtual']);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'ASSET_COMPONENT_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            'PARENT_OF',
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          const itemKafkaObject: CreateKafkaObject = {
            parentId: createdComponentNode[index].id,
            parentLabel: createdComponentNode[index].labels,
            referenceId: componentNode.identity.low,
            referenceLabel: componentNode.labels,
            url: winregrationResourceUrl,
            relationName: 'WD_COMPONENT_OF',
            virtualNodeLabels: createdComponentNode[index].labels,
            virtualPropertyFieldForTargetDatabase: 'type_code',
            name: componentNode.properties['type_code'],
            trId,
          };

          await this.kafkaService.producerSendMessage('createComponentRelation', JSON.stringify(itemKafkaObject));
        }

        return { statusCode: 200, result: 'succesfully added', doc_no: createMaterialDto.doc_no };
      } else {
        isDeleteOrCreateNodes = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.return === 'X') {
            return item;
          }
        });
        if (isDeleteOrCreateNodes.length !== createMaterialDto.createMaterialArr.length) {
          throw new HttpException(multiple_process_error({}), 400);
        }

        const spareDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === SpareTypeEnum.SPARE && !item.serial_number) {
            return item;
          }
        });

        const componentDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === SpareTypeEnum.SPARE && item.serial_number && item.count == 1) {
            return item;
          }
        });
        const resourceDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === ResourceTypeEnum.RESOURCE) {
            return item;
          }
        });
        const exceptionDtoArray = createMaterialDto.createMaterialArr.filter((item) => {
          if (item.material_type_code === SpareTypeEnum.SPARE && item.serial_number && item.count > 1) {
            return item;
          }
        });

        if (exceptionDtoArray.length > 0) {
          throw new HttpException(exception_array_handled(), 400);
        }

        const wintegrationUpdateSpareNodeDto = [];
        const assetUpdateSpareNodesInfo = [];
        const assetUpdateAsDeductSpareNodesInfo = [];
        const wintegrationSpareNodesInfo = [];

        const wintegrationUpdateResourceNodeDto = [];
        const assetUpdateResourceNodesInfo = [];
        const wintegrationResourceNodesInfo = [];

        const wintegrationDeleteComponentNodeDto = [];
        const assetDeleteComponentNodesInfo = [];
        const wintegrationComponentNodesInfo = [];
        if (!spareDtoArray.length && !resourceDtoArray.length && !componentDtoArray.length) {
          throw new HttpException('cannot find any spare or resources in request', 400);
        }

        const updateSpareUrl = await this.configService.get('UPDATE_SPARE_URL');
        const updateResourceUrl = await this.configService.get('UPDATE_RESOURCE_URL');
        const deleteComponentUrl = await this.configService.get('DELETE_COMPONENT_URL');

        for (let index = 0; index < resourceDtoArray.length; index++) {
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === resourceDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({}), 400);
          }

          const assetResourceNode = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          //-----control koyulacak----

          //if type has any resource instanca it will update the node
          if (assetResourceNode[0]?.get('children')) {
            const resourceBody = { id: assetResourceNode[0]?.get('children').properties.referenceId.toString() };
            assetUpdateResourceNodesInfo.push(resourceBody);
            wintegrationUpdateResourceNodeDto.push(resourceDtoArray[index]);
            wintegrationResourceNodesInfo.push(assetResourceNode[0]?.get('children'));
          }
        }

        const getAllResourceUrl = await this.configService.get('GET_ALL_RESOURCE_URL');

        let getResourceNodesFromAsset = [];
        if (assetUpdateResourceNodesInfo.length) {
          getResourceNodesFromAsset = await this.httpService.post(
            getAllResourceUrl,
            { resourceGetArray: assetUpdateResourceNodesInfo },
            { authorization },
          );
        }

        //handle update spare nodes in asset and wintegration microsevices
        for (let index = 0; index < getResourceNodesFromAsset.length; index++) {
          let count =
            getResourceNodesFromAsset[index].properties.count - wintegrationUpdateResourceNodeDto[index].count;
          if (count < 0) {
            throw new HttpException(cannot_return_items(), 400);
          }
          const newData = { count };
          assetUpdateResourceNodesInfo[index]['newData'] = newData;
        }
        let updatedResourceNodes = [];
        if (assetUpdateResourceNodesInfo.length) {
          updatedResourceNodes = await this.httpService.patch(
            updateResourceUrl,
            { updateResourceArr: assetUpdateResourceNodesInfo },
            { authorization },
          );
        }

        for (let index = 0; index < updatedResourceNodes.length; index++) {
          updatedResourceNodes[index];

          const resourceEntity = new ResourceEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(
            resourceEntity,
            wintegrationUpdateResourceNodeDto[index],
          );
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const resourceNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.RESOURCE]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootResourcesNode[0].get('n').identity.low,
            rootResourcesNode[0].get('n').labels,
            { isDeleted: false },
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            resourceNode.identity.low,
            resourceNode.labels,
            { isDeleted: false },
            wintegrationResourceNodesInfo[index].identity.low,
            wintegrationResourceNodesInfo[index].labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        //----------------------------------UPDATE SPARES-----------------------------

        for (let index = 0; index < spareDtoArray.length; index++) {
          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === spareDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({}), 400);
          }

          const assetSpareNode = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          const nodeWareHouse = wareHouses[0]?.children.filter((wareHouse) => {
            if (wareHouse.wareHouseCode === spareDtoArray[index].wareHouseCode) {
              return wareHouse;
            }
          });
          // if (!nodeWareHouse || !nodeWareHouse.length) {
          //   throw new HttpException(warehouse_not_exist({ no: spareDtoArray[index].wareHouseCode }), 400);
          // }

          //-----control koyulacak----

          //if type has any resource instanca it will update the node
          if (assetSpareNode[0]?.get('children')) {
            // const spareBody = { id: assetSpareNode[0]?.get('children').properties.referenceId.toString() };
            // assetUpdateSpareNodesInfo.push(spareBody);

            const spareBody = {
              id: assetSpareNode[0]?.get('children').properties.referenceId.toString(),
              labels: assetSpareNode[0]?.get('children').properties.referenceLabel,
            };
            const newData = {};
            newData['structureType'] = 'wareHouse';
            newData['structure'] = { id: nodeWareHouse[0].id, label: ['WareHouse'] };
            newData['count'] = spareDtoArray[index].count * -1;
            newData['supplier'] = sapContactNode.children[0].id.toString();
            newData['externalNode'] = true;
            spareBody['newData'] = newData;
            assetUpdateSpareNodesInfo.push(spareBody);
            assetUpdateAsDeductSpareNodesInfo.push(spareBody);

            wintegrationUpdateSpareNodeDto.push(spareDtoArray[index]);
            wintegrationSpareNodesInfo.push(assetSpareNode[0]?.get('children'));
          }
        }

        let updatedSpareNodes = [];
        if (assetUpdateSpareNodesInfo.length) {
          updatedSpareNodes = await this.httpService.patch(
            updateSpareUrl,
            { updateSpareArr: assetUpdateSpareNodesInfo },
            { authorization },
          );
        }

        for (let i = 0; i < assetUpdateSpareNodesInfo.length; i++) {
          assetUpdateSpareNodesInfo[i].newData['count'] = assetUpdateSpareNodesInfo[i].newData['count'] * -1;
        }

        const getAllSpareUrl = await this.configService.get('GET_ALL_SPARE_URL');

        let getSpareNodesFromAsset = [];
        if (assetUpdateSpareNodesInfo.length) {
          getSpareNodesFromAsset = await this.httpService.post(
            getAllSpareUrl,
            { spareGetArray: assetUpdateSpareNodesInfo },
            { authorization },
          );
        }

        //handle update spare nodes in asset and wintegration microsevices
        for (let index = 0; index < getSpareNodesFromAsset.length; index++) {
          let count = getSpareNodesFromAsset[index].properties.count - wintegrationUpdateSpareNodeDto[index].count;
          if (count < 0) {
            throw new HttpException(cannot_return_items(), 400);
          }
          const newData = { count };
          assetUpdateSpareNodesInfo[index]['newData'] = newData;
        }
        // let updatedSpareNodes = [];
        // if (assetUpdateSpareNodesInfo.length) {
        //   updatedSpareNodes = await this.httpService.patch(
        //     updateSpareUrl,
        //     { updateSpareArr: assetUpdateSpareNodesInfo },
        //     { authorization },
        //   );
        // }

        for (let index = 0; index < updatedSpareNodes.length; index++) {
          const spareEntity = new SpareEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(spareEntity, wintegrationUpdateSpareNodeDto[index]);
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const spareNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.SPARE]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootSparesNode[0].get('n').identity.low,
            rootSparesNode[0].get('n').labels,
            { isDeleted: false },
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            spareNode.identity.low,
            spareNode.labels,
            { isDeleted: false },
            wintegrationSpareNodesInfo[index].identity.low,
            wintegrationSpareNodesInfo[index].labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
        //------------------------Component Delete-------------------
        for (let index = 0; index < componentDtoArray.length; index++) {
          console.log('---------------------------------------------------');

          const typeNode = materialTypes.find((type) => {
            if (type.get('parent').properties.type_code === componentDtoArray[index].type_code) {
              return type;
            }
          });

          if (!typeNode) {
            throw new HttpException(type_not_exist({}), 400);
          }

          const wintegrationComponentNode = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('children').identity.low,
            typeNode.get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false, serial_number: componentDtoArray[index].serial_number },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          const assetComponentNode = await this.neo4jService.findChildrensByIdAndFilters(
            wintegrationComponentNode[0].get('children').identity.low,
            wintegrationComponentNode[0].get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );
          //-----control koyulacak----

          //if type has any resource instanca it will update the node
          if (assetComponentNode[0]?.get('children')) {
            const componentBody = { id: assetComponentNode[0]?.get('children').properties.referenceId.toString() };
            assetDeleteComponentNodesInfo.push(componentBody);
            wintegrationDeleteComponentNodeDto.push(componentDtoArray[index]);
            wintegrationComponentNodesInfo.push(assetComponentNode[0]?.get('children'));
          }
        }

        let deletedComponentNodes = [];
        if (assetDeleteComponentNodesInfo.length) {
          deletedComponentNodes = await this.httpService.post(
            deleteComponentUrl,
            { componentDeleteArray: assetDeleteComponentNodesInfo },
            { authorization },
          );
        }

        for (let index = 0; index < deletedComponentNodes.length; index++) {
          const componentEntity = new ComponentEntity();
          const wintegrationTypeObject = assignDtoPropToEntity(
            componentEntity,
            wintegrationDeleteComponentNodeDto[index],
          );
          wintegrationTypeObject['trId'] = trId;
          wintegrationTypeObject['docNo'] = createMaterialDto.doc_no;
          wintegrationTypeObject['currency'] = 'TRY';
          const componentNode = await this.neo4jService.createNode(wintegrationTypeObject, [Neo4jLabelEnum.COMPONENT]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            rootComponentsNode[0].get('n').identity.low,
            rootComponentsNode[0].get('n').labels,
            { isDeleted: false },
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            wintegrationComponentNodesInfo[index].identity.low,
            wintegrationComponentNodesInfo[index].labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.updateByIdAndFilter(
            wintegrationComponentNodesInfo[index].identity.low,
            wintegrationComponentNodesInfo[index].labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        }
        return { statusCode: 200, message: 'successfully returned item ', doc_no: createMaterialDto.doc_no };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error.response);
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statuCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.MULTIPLE_PROCESS_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.TYPE_NOT_EXIST) {
          throw new TypeNotFound({ args: error.response.params });
        }
        if (error.response?.code == CustomAssetError.WAREHOUSE_NOT_EXIST) {
          throw new WareHouseNotFound({ args: error.response.params });
        }
        if (error.response?.code == CustomAssetError.CANNOT_NOT_RETURN_MATERİAL) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
        if (error.response?.code == CustomAssetError.SPARE_SERIAL_NUMBER_COUNT_GREATER_THAN_1_EXCEPTION) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getTypesBySuperset(superSet, neo4jQuery: any, header: any) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let children;
      let finalResponse;
      switch (superSet) {
        case TypeSuperSetEnum.SPARE:
          console.log('here');
          children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            typesNode[0].get('n').identity.low,
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false },
            [],
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false, material_type_code: 'ZYDP', serial_number_required: '' },
            ['Virtual'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            neo4jQuery,
          );
          children = children.map((item) => {
            item.get('children').properties['id'] = item.get('children').identity.low;
            return item.get('children').properties;
          });
          finalResponse = { ...typesNode[0].get('n').properties, children };

          return finalResponse;
        case TypeSuperSetEnum.COMPONENT:
          children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            typesNode[0].get('n').identity.low,
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false },
            [],
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false, material_type_code: 'ZYDP', serial_number_required: 'X' },
            ['Virtual'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            neo4jQuery,
          );
          children = children.map((item) => {
            item.get('children').properties['id'] = item.get('children').identity.low;
            return item.get('children').properties;
          });
          finalResponse = { ...typesNode[0].get('n').properties, children };

          return finalResponse;

        case TypeSuperSetEnum.RESOURCE:
          children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            typesNode[0].get('n').identity.low,
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false },
            [],
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false, material_type_code: 'ZSRF' },
            ['Virtual'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            neo4jQuery,
          );
          children = children.map((item) => {
            item.get('children').properties['id'] = item.get('children').identity.low;
            return item.get('children').properties;
          });
          finalResponse = { ...typesNode[0].get('n').properties, children };

          return finalResponse;

        default:
          children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            typesNode[0].get('n').identity.low,
            [Neo4jLabelEnum.TYPES],
            { isDeleted: false },
            [],
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            ['Virtual'],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            neo4jQuery,
          );
          children = children.map((item) => {
            item.get('children').properties['id'] = item.get('children').identity.low;
            return item.get('children').properties;
          });
          finalResponse = { ...typesNode[0].get('n').properties, children };

          return finalResponse;
      }
    } catch (error) {}
  }
  async findTypeWithSearchString(header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      let typeIdArrays = [];
      for (let index = 0; index < matchedNodes.length; index++) {
        const childs = await this.neo4jService.findChildrensByIdAndFilters(
          matchedNodes[index].get('children').identity.low,
          matchedNodes[index].get('children').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        typeIdArrays.push(childs[0].get('children').properties.referenceId);
      }

      const finalResponse = { typeIdArrays };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findTypeWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
  }
  async findTypeWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      console.log(typesNode[0].get('n'));

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      console.log(searchColumn);
      console.log(searchType);

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        1,
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );

      let typeIdArrays = [];
      for (let index = 0; index < matchedNodes.length; index++) {
        const childs = await this.neo4jService.findChildrensByIdAndFilters(
          matchedNodes[index].get('children').identity.low,
          matchedNodes[index].get('children').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        console.log(childs[0].get('parent'));

        typeIdArrays.push(childs[0].get('children').properties.referenceId);
      }

      const finalResponse = { typeIdArrays };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findTypeWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async orderResponse(sapResponseDto: SapResponseDto, header: any) {
    try {
      const { documentNo, pid } = sapResponseDto;
      const sapHeaderNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.PAYMENTREQUEST], { pid });

      if (!sapHeaderNode || sapHeaderNode.length === 0) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (sapHeaderNode[0].get('n').properties.status === 'gönderildi') {
        await this.neo4jService.updateByIdAndFilter(
          sapHeaderNode[0].get('n').identity.low,
          sapHeaderNode[0].get('n').labels,
          { isDeleted: false },
          [],
          { status: 'tamamlandı', documentNo },
        );
        return { message: 'başarılı bir şekilde kaydedildi', statusCode: 200 };
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException(
              { message: 'bu alan üzerinde artık işlem yapılamaz', code: 400 },
              HttpStatus.BAD_REQUEST,
            );
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    }
  }

  async orderRequest(headerId: any, header: any) {
    try {
      const sapHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.PAYMENTREQUEST], {
        isDeleted: false,
      });
      if (!sapHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (sapHeaderNode.properties.status === 'yeni' || sapHeaderNode.properties.status === 'onaylandı') {
        const children = await this.neo4jService.findChildrensByIdAndFilters(
          sapHeaderNode.identity.low,
          sapHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.MATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        const url = 'https://bpm.ifm.gov.tr/bpm/system/login';
        const Authorization = 'Basic YmF3YWRtaW46cGFzc3cwcmQ=';
        const body = {
          refresh_groups: true,
          requested_lifetime: 7200,
        };

        const login2 = await this.httpService.postForGetCookie(url, body, { Authorization });

        let Cookie = '';
        //for get and parse SAP cookie-Later will add to specific function
        for (let index = 0; index < login2.cookie.length; index++) {
          const element = login2.cookie[index];

          let elementTest = element.split(';');

          if (index === login2.cookie.length - 1) {
            Cookie = Cookie + elementTest[0];
          } else {
            Cookie = Cookie + elementTest[0] + '; ';
          }
        }

        if (children.length > 0) {
          const data2 = {
            input: [
              {
                name: 'purchaseRequisitionInput',
                data: {
                  prAccount: [
                    {
                      assetNo: '',
                      costCenter: '',
                      glAccount: '',
                      netValue: 0,
                      orderId: '',
                      preqItem: '',
                      quantity: 0,
                      serialNo: '',
                    },
                  ],
                  prItem: [],
                  prType: 'ZWIN',
                  serviceAccount: [
                    {
                      docItem: '',
                      outline: '',
                      percent: 0,
                      serialNo: '',
                      serialNoItem: '',
                      srvLine: '',
                    },
                  ],
                  serviceLines: [
                    {
                      currency: '',
                      docItem: '',
                      grossPrice: 0,
                      outline: '',
                      quantity: 0,
                      service: '',
                      shortText: '',
                      srvLine: '',
                      uom: '',
                    },
                  ],
                },
              },
            ],
          };

          for (let index = 0; index < children.length; index++) {
            data2.input[0].data['prItem'].push({
              acctasscat: '',
              currency: children[index].get('children').properties.currency,
              itemCat: '',
              material: '1000000031',
              matlGroup: '',
              pckgNo: '',
              plant: '1100',
              preqItem: '1',
              preqPrice: children[index].get('children').properties.preqPrice,
              purGroup: children[index].get('children').properties.purGroup,
              quantity: children[index].get('children').properties.quantity,
              shortText: '',
              unit: 'ADT',
              vendMat: '',
            });
          }
          const data = JSON.stringify(data2);

          const url2 = 'https://bpm.ifm.gov.tr/bpm/processes?model=Purchase Requisition Process&container=PR';
          const headers = {
            BPMCSRFToken: login2.data['csrf_token'],
            'Content-Type': 'application/json',
            Accept: 'application/json',

            Cookie,
          };

          const login = await this.httpService.post(url2, data, headers);

          await this.neo4jService.updateByIdAndFilter(
            sapHeaderNode.identity.low,
            sapHeaderNode.labels,
            { isDeleted: false },
            [],
            { status: 'gönderildi', pid: login.id, documentNo: login.id },
          );
          return `oluşturulan istek numarası = ${login.id}`;
        } else {
          throw new HttpException(null_valuev2({ id: '2' }), 400);
        }
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }
          if (error.response?.code == CustomAssetError.NULL_VALUE) {
            throw new HttpException({ message: 'gönderilecek malzeme bulunamadı', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException(
              { message: 'bu alan üzerinde artık işlem yapılamaz', code: 400 },
              HttpStatus.BAD_REQUEST,
            );
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async materialConsumption(data: MaterialConsumptionDto, header) {
    try {
      const trId = generateUuid();
      const { user } = header;
      let url = (await this.configService.get('SAP_URL')) + '/zmm_fm_malzeme_tuketimi';

      let reqlogObj = {
        transactionId: trId,
        activityName: 'Material Consumption Request',
        date: moment().toISOString(true),
        requestBody: data,
        type: 'request',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(reqlogObj));
      console.log(JSON.stringify(reqlogObj));

      const username = await this.configService.get('SAP_USER');
      const password = '#' + (await this.configService.get('SAP_PASSWORD'));
      const base64data = encriptForBase64(username, password);

      const result = await this.httpService.post(url, data, { authorization: base64data, 'Application-User': user });

      let resLogObj = {
        transactionId: trId,
        activityName: 'Material Consumption Request',
        date: moment().toISOString(true),
        requestBody: data,
        responseBody: result,
        type: 'response',
        integrationType: 'SAP',
      };
      this.kafkaService.producerSendMessage(WintegrationTopics.INTEGRATION_LOG_TOPIC, JSON.stringify(resLogObj));
      console.log(JSON.stringify(resLogObj));

      return result;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getHistoryOfMaterial(data: TypeGetObject, header) {
    try {
      const { id, superSet } = data;

      const findNode = await this.neo4jService.findByIdAndFilters(+id, [superSet], { isDeleted: false });

      if (!findNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      const findChild = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [superSet],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL, superSet],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );

      const getHistory = await this.neo4jService.getWintegrationHistoryV2(
        findNode.identity.low,
        findNode.labels,
        { isDeleted: false },
        findChild[0]['_fields'][1].identity.low,
        findChild[0]['_fields'][1].labels,
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        'createdAt',
        'DESC',
      );

      //  let children= getHistory.map((history)=>{
      //     return history['_fields'][1];
      //   })

      let children = getHistory.map((history) => {
        return history['_fields'][0];
      });

      return { parent: findNode, children };
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            InvalidRequest();
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
          }
          if (error.response?.code == CustomAssetError.NULL_VALUE) {
            throw new HttpException({ message: 'gönderilecek malzeme bulunamadı', code: 400 }, HttpStatus.BAD_REQUEST);
          }

          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException(
              { message: 'bu alan üzerinde artık işlem yapılamaz', code: 400 },
              HttpStatus.BAD_REQUEST,
            );
          }
        } else {
          throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  // async getWintegrationHistoryV2(
  //   root_id:string,
  //   root_labels: string[] = [],
  //   root_filters: object = {},
  //   child_id:string,
  //   children_labels: string[] = [],
  //   children_filters: object = {},
  //   excluted_relation_name:string,
  //   relation_filters: object = {},
  //   sortProperty:'createdAt' | 'updatedAt' = 'createdAt',
  //   orderBy: 'DESC' | 'ASC' = 'DESC'
  // ) {
  //   try {
  //     const rootLabelsWithoutEmptyString =
  //       filterArrayForEmptyString(root_labels);
  //     const childrenLabelsWithoutEmptyString =
  //       filterArrayForEmptyString(children_labels);

  //     const cypher =
  //       `MATCH p=(n` +
  //       dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
  //       dynamicFilterPropertiesAdder(children_filters) +
  //       `<-[:PARENT_OF` +
  //       dynamicFilterPropertiesAdderAndAddParameterKey(
  //         relation_filters,
  //         FilterPropertiesType.RELATION,
  //         "2"
  //       ) +
  //       `]-(m` +
  //       dynamicLabelAdder(rootLabelsWithoutEmptyString) +
  //       dynamicFilterPropertiesAdderAndAddParameterKey(root_filters) +
  //       `WHERE  id(n)=${child_id}`+
  //       ` RETURN m ORDER BY  m.${sortProperty}  ${orderBy}`;

  //     children_filters = changeObjectKeyName(children_filters);
  //     relation_filters = changeObjectKeyName(relation_filters, "2");
  //     const parameters = {
  //       ...root_filters,
  //       ...children_filters,
  //       ...relation_filters,
  //     };
  //     const result = await this.neo4jService.read(cypher, parameters);
  //     return result["records"];
  //   } catch (error) {
  //     if (error.response?.code) {
  //       throw new HttpException(
  //         { message: error.response?.message, code: error.response?.code },
  //         error.status
  //       );
  //     } else {
  //       throw new HttpException(error, 500);
  //     }
  //   }
  // }

  // async getWintegrationHistory(
  //   root_id:string,
  //   root_labels: string[] = [],
  //   root_filters: object = {},
  //   child_id:string,
  //   children_labels: string[] = [],
  //   children_filters: object = {},
  //   excluted_relation_name:string,
  //   relation_filters: object = {},
  //   sortProperty:'createdAt' | 'updatedAt' = 'createdAt',
  //   orderBy: 'DESC' | 'ASC' = 'DESC'
  // ) {
  //   try {
  //     const rootLabelsWithoutEmptyString =
  //       filterArrayForEmptyString(root_labels);
  //     const childrenLabelsWithoutEmptyString =
  //       filterArrayForEmptyString(children_labels);

  //     const cypher =
  //       `MATCH p=(n` +
  //       dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
  //       dynamicFilterPropertiesAdder(children_filters) +
  //       `<-[r` +
  //       dynamicFilterPropertiesAdderAndAddParameterKey(
  //         relation_filters,
  //         FilterPropertiesType.RELATION,
  //         "2"
  //       ) +
  //       `]-(m` +
  //       dynamicLabelAdder(rootLabelsWithoutEmptyString) +
  //       dynamicFilterPropertiesAdderAndAddParameterKey(root_filters) +
  //       `WHERE ALL( rel in relationships(p) WHERE type(rel)<>"${excluted_relation_name}")`+
  //       ` AND id(n)=${child_id} AND id(m)<>${root_id}`+
  //       ` RETURN n,m ORDER BY  m.${sortProperty}  ${orderBy}`;

  //     children_filters = changeObjectKeyName(children_filters);
  //     relation_filters = changeObjectKeyName(relation_filters, "2");
  //     const parameters = {
  //       ...root_filters,
  //       ...children_filters,
  //       ...relation_filters,
  //     };
  //     const result = await this.neo4jService.read(cypher, parameters);
  //     return result["records"];
  //   } catch (error) {
  //     if (error.response?.code) {
  //       throw new HttpException(
  //         { message: error.response?.message, code: error.response?.code },
  //         error.status
  //       );
  //     } else {
  //       throw new HttpException(error, 500);
  //     }
  //   }
  // }

 

 
 ////////////////////////////////////// SAP - MAHAL ENTEGRASYONU //////////////////////////////////////

 async createMahal(mahalInput: Data, header) {
  try {
    const {realm, authorization, language} = header;
    const token = await this.handleUserLogin();
    if (token) {
          console.log("token===============================GELDİ====")
    }

    const {
      TRANSACTION_ID,
      TRANSACTION_TYPE,
      MASTER_DATA
    } =  mahalInput;

    const {
      MAHAL,
      BLOKGRUP
    } = MASTER_DATA;
    
    const { 
      COSETTLE_PARAM,
      RENTAL_OBJECT,
  
      OBJECT_ADDRESS,
      EXTENSION_OUT,
      MEASUREMENT,
      OPTION_RATE,
      OCCUPANCY,
      STATUS,
      TERM_ORG_ASSIGNMENT,
      TERM_PAYMENT,
      TERM_RHYTHM,
      TERM_VACANCY
    } = MAHAL

    

    let mahal = EXTENSION_OUT?.map((item) => item?.STRUCTURE == "ZZMHLKD" ? item:undefined);
    mahal = mahal.filter((item) => item != undefined); 

    const props = assignDtoPropToEntity(new SapMahal(), 
      {code: mahal?.[0]?.VALUEPART1,
       name: RENTAL_OBJECT?.RENTAL_OBJECT_TEXT ? RENTAL_OBJECT?.RENTAL_OBJECT_TEXT: ""});



    const COSETTLE_PARAM_props = COSETTLE_PARAM ? assignDtoPropToEntity(new SapMahal(), COSETTLE_PARAM):undefined;
    const RENTAL_OBJECT_props =  RENTAL_OBJECT ? assignDtoPropToEntity(new SapMahal(), RENTAL_OBJECT):undefined;
    const OBJECT_ADDRESS_props = OBJECT_ADDRESS ? OBJECT_ADDRESS: undefined;
    const EXTENSION_OUT_props =  [assignDtoPropToEntity(new SapMahal(), mahal?.[0])];


    //sapMahalBaseEntity = new SapMahal();
    const MEASUREMENT_props = MEASUREMENT ? MEASUREMENT?.map((item) => { return assignDtoPropToEntity(new SapMahal(), item)}):undefined;



    const OPTION_RATE_props = OPTION_RATE ? OPTION_RATE?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const OCCUPANCY_props = OCCUPANCY ? OCCUPANCY?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const STATUS_props = STATUS ? STATUS?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const TERM_ORG_ASSIGNMENT_props = TERM_ORG_ASSIGNMENT ? TERM_ORG_ASSIGNMENT?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const TERM_PAYMENT_props = TERM_PAYMENT ? TERM_PAYMENT?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const TERM_RHYTHM_props = TERM_RHYTHM ? TERM_RHYTHM?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const TERM_VACANCY_props = TERM_VACANCY ? TERM_VACANCY?.map((item) => assignDtoPropToEntity(new SapMahal(), item)):undefined;
    const transactions_props = assignDtoPropToEntity(new SapMahal(), 
       {TRANSACTION_ID: TRANSACTION_ID ? TRANSACTION_ID: "", TRANSACTION_TYPE: TRANSACTION_TYPE ? TRANSACTION_TYPE: ""});
    const BLOKGRUP_props = BLOKGRUP ? assignDtoPropToEntity(new SapMahal(), BLOKGRUP):undefined;

       console.log("WINTEGRATION CREATE OBJECT OLUŞTU===================================")

       console.log("COSETTLE_PARAM_props===================================",COSETTLE_PARAM_props)
       console.log("RENTAL_OBJECT_props===================================",RENTAL_OBJECT_props)
       console.log("OBJECT_ADDRESS_props===================================",OBJECT_ADDRESS_props)
       console.log("EXTENSION_OUT_props===================================",EXTENSION_OUT_props)
       console.log("MEASUREMENT_props===================================",MEASUREMENT_props)
       console.log("OPTION_RATE_props===================================",OPTION_RATE_props)
       console.log("OCCUPANCY_props===================================",OCCUPANCY_props)
       console.log("STATUS_props===================================",STATUS_props)
       console.log("TERM_ORG_ASSIGNMENT_props===================================",TERM_ORG_ASSIGNMENT_props)
       console.log("TERM_PAYMENT_props===================================",TERM_PAYMENT_props)
       console.log("TERM_RHYTHM_props===================================",TERM_RHYTHM_props)
        console.log("TERM_VACANCY_props===================================",TERM_VACANCY_props)
        console.log("transactions_props===================================",transactions_props)
        console.log("BLOKGRUP_props===================================",BLOKGRUP_props)
 


 
 
    const createdMahal = await this.MAHALTYPEModel.create({
       input: [{
        ...props,

        parentOfMahal: {
          connect: {
            where: {
              node: {
                isDeleted:false
              }
            },
            edge: {
              isDeleted:false
            }
          }
        },

        ...(COSETTLE_PARAM_props && {COSETTLE_PARAM: {
          create: {
            node: {
              ...COSETTLE_PARAM_props
            },
            edge: {
              isDeleted:false
            }
          }
        }})
        ,
        ...(RENTAL_OBJECT_props && { RENTAL_OBJECT: {
          create: {
            node: {
              ...RENTAL_OBJECT_props
            },
            edge: {
              isDeleted:false
            }
          }
        }}),
      

  
        ...(OBJECT_ADDRESS_props && {
          OBJECT_ADDRESS: {
            create:  [OBJECT_ADDRESS_props]?.map((item) => {
              return {
              
                node: {
                  ...item
                },
                edge: {
                  isDeleted:false
                }
               
              }
            })
            }
          }),

          ...(EXTENSION_OUT_props && {
            EXTENSION_OUT: {
              create: EXTENSION_OUT_props?.map((item) => {
                return {
                
                  node: {
                    ...item
                  },
                  edge: {
                    isDeleted:false
                  }
                 
                }
              })
              }
            }),

            // ...(EXTENSION_OUT_props && { EXTENSION_OUT: {
            //   create: {
            //     node: {
            //       ...EXTENSION_OUT_props
            //     },
            //     edge: {
            //       isDeleted:false
            //     }
            //   }
            // }}),
    




       ...(MEASUREMENT_props && {
        MEASUREMENT: {
          create: MEASUREMENT_props?.map((item) => {
            return {
            
              node: {
                ...item
              },
              edge: {
                isDeleted:false
              }
             
            }
          })
          }
        }),



     ...(OPTION_RATE_props && {
      OPTION_RATE: {
        create: OPTION_RATE_props?.map((item) => {
          return {
          
            node: {
              ...item
            },
            edge: {
              isDeleted:false
            }
           
          }
        })
        }
      }),
  




   ...(OCCUPANCY_props && {
    OCCUPANCY: {
      create: OCCUPANCY_props?.map((item) => {
        return {
        
          node: {
            ...item
          },
          edge: {
            isDeleted:false
          }
         
        }
      })
      }
    }),


    ...(STATUS_props && {
      STATUS: {
        create: STATUS_props?.map((item) => {
          return {
          
            node: {
              ...item
            },
            edge: {
              isDeleted:false
            }
           
          }
        })
        }
      }),


  ...(TERM_ORG_ASSIGNMENT_props && {
    TERM_ORG_ASSIGNMENT: {
      create: TERM_ORG_ASSIGNMENT_props?.map((item) => {
        return {
        
          node: {
            ...item
          },
          edge: {
            isDeleted:false
          }
         
        }
      })
      }
    }),

  ...(TERM_PAYMENT_props && {
    TERM_PAYMENT: {
      create: TERM_PAYMENT_props?.map((item) => {
        return {
        
          node: {
            ...item
          },
          edge: {
            isDeleted:false
          }
         
        }
      })
      }
    }),



  
  ...(TERM_RHYTHM_props && {
    TERM_RHYTHM: {
      create: TERM_RHYTHM_props?.map((item) => {
        return {
        
          node: {
            ...item
          },
          edge: {
            isDeleted:false
          }
         
        }
      })
      }
    }),


    ...(TERM_VACANCY_props && {
      TERM_VACANCY: {
        create: TERM_VACANCY_props?.map((item) => {
          return {
          
            node: {
              ...item
            },
            edge: {
              isDeleted:false
            }
           
          }
        })
        }
      }),

      ...(transactions_props && {transactions: {
        create: {
          node: {
            ...transactions_props
          },
          edge: {
            isDeleted:false
          }
        }
      }}),


  ...( BLOKGRUP_props && {blokblokgrup: {
    create: {
      node: {
        ... BLOKGRUP_props
      },
      edge: {
        isDeleted:false
      }
    }
    }}),

        
   }],

  });

  console.log("***************************** MAHAL YARATILDI **********************************************")
  

  let measurementBrut;
  let measurementNet; 
  let grossArea;
  let netArea; 
  
  MAHAL?.MEASUREMENT?.map((item) =>{
    if(item?.MEASUREMENT == "Z002" ){
      measurementBrut = item?.MEASUREMENT
      grossArea = item.VALUE_AVAIL;
    }
    else if (item?.MEASUREMENT == "Z001" ){
      measurementNet = item?.MEASUREMENT;
      netArea = item.VALUE_AVAIL;
    }
    else {
      measurementBrut = item?.MEASUREMENT
      grossArea = item.VALUE_AVAIL;
    }
  })

  let taskData = new TaskData();
  taskData.TRANSACTION_ID = TRANSACTION_ID;
  taskData.TRANSACTION_TYPE= TRANSACTION_TYPE;
  taskData.VALUEPART1 = mahal?.[0]?.VALUEPART1;
  taskData.RENTAL_OBJECT = RENTAL_OBJECT?.RENTAL_OBJECT;
  taskData.USAGE_TYPE = RENTAL_OBJECT?.USAGE_TYPE;
  taskData.RENTAL_OBJECT_TEXT = RENTAL_OBJECT?.RENTAL_OBJECT_TEXT;
  // // taskData.RENTAL_UNIT_OLD_SYSTEM = RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM;
  taskData.FLOOR = RENTAL_OBJECT?.FLOOR;
  taskData.FLOOR_TEXT = RENTAL_OBJECT?.FLOOR_TEXT;
  taskData.BUSINESS_ENTITY = BLOKGRUP?.BUSINESS_ENTITY;
  taskData.BUSINESS_ENTITY_TEXT = BLOKGRUP?.BUSINESS_ENTITY_TEXT;

  taskData.BUILDING_TEXT = BLOKGRUP?.BUSINESS_ENTITY_TEXT;
  taskData.BUILDING_TYPE = BLOKGRUP?.BUILDING_TYPE;
  taskData.BUILDING_TYPE_TEXT = BLOKGRUP?.BUILDING_TYPE_TEXT;
  taskData.BUILDING_PERMIT_NOTE = BLOKGRUP?.BUILDING_PERMIT_NOTE;

  const errors = await validate(taskData);
  if (errors.length > 0) {
    let order = 1;
    let MESSAGE = "";
   
    errors?.map((error) => {
      MESSAGE = MESSAGE + ' '+order;
      for (let key in error.constraints) {
        MESSAGE = MESSAGE+' - '+ error.constraints[key];
      }
      order++
      
    });
    return {TRANSACTION_ID: TRANSACTION_ID, SUCCESS: false, ERROR: "Validation Error", MESSAGE};
  } 

  let architectural = EXTENSION_OUT?.map((item) => item?.STRUCTURE == "ZZTVFKD" ? item?.VALUEPART1:undefined);
  architectural = architectural.filter((item) => item != undefined); 


  const facilityStructureInput =
     {
      header: header,
      transactionInput: {
        transactionId: TRANSACTION_ID,
        transactionType: TRANSACTION_TYPE
      },
      /////////////////////////  SPACE (MAHAL KISMI)//////////////////////////////////////////////////
      spaceInput: {     
        canRent : BigInt( RENTAL_OBJECT?.RENTAL_OBJECT).toString().startsWith("999") ? false:true,
        
        name: RENTAL_OBJECT?.RENTAL_OBJECT_TEXT,
        tag: [BigInt( RENTAL_OBJECT?.RENTAL_OBJECT).toString()],
        measurementBrut: measurementBrut,
        measurementNet: measurementNet,
        grossArea:grossArea,
        netArea: netArea,
        usage: MAHAL?.RENTAL_OBJECT?.USAGE_TYPE,
      
        code: mahal?.[0]?.VALUEPART1,
        ...(RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM.length>0 && {oldCode: RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM}),
        
        ...(TRANSACTION_TYPE == "3" && {blocked: true}),
        ...(TRANSACTION_TYPE == "4" && {blocked: false}),
        ...(TRANSACTION_TYPE == "1" && {blocked: false}),

        ...(TRANSACTION_TYPE == "1" && RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM &&  RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM != "" && 
           {oldCode: RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM}),  // kontrol değişkeni

        ...(TRANSACTION_TYPE == "2" && RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM &&  RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM != "" &&
            RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM !=  mahal?.[0]?.VALUEPART1 &&
            {oldCode: RENTAL_OBJECT?.RENTAL_UNIT_OLD_SYSTEM}),  // kontrol değişkeni

                
        //sap'dan gelmeyip default setting yapılan değişkenler (space için)
        category: "",
        status:  "FacilityStatus1",
        architecturalName: architectural?.length > 0 ? architectural?.[0]: "<Architectural Name>",
        //images= [],
        nodeType: "Space",
        architecturalCode: architectural?.length > 0 ? architectural?.[0]: "<Architectural Code>",
        description: "",
        //usableHeight: 0,
        roomTag: []
      },
      /////////////////////////  SPACE (MAHAL KISMI) SONU //////////////////////////////////////////////////
      /////////////////////////  FLOOR KISMI ///////////////////////////////////////////////////////////////
      floorInput: {
       code: MAHAL?.RENTAL_OBJECT?.FLOOR,
       name: MAHAL?.RENTAL_OBJECT?.FLOOR_TEXT,
  
       tag: [],
       description: "",
       nodeType: "Floor",
       elevation: 0,
       height: 0,
       category: "FacilityFloorType2",
      },
      /////////////////////////  FLOOR KISMI SONU///////////////////////////////////////////////////////////
      /////////////////////////  BLOK KISMI ///////////////////////////////////////////////////////////////
      blockInput: {
        code: BLOKGRUP?.BUILDING_PERMIT_NOTE,
        name:  BLOKGRUP?.BUILDING_TEXT,

        tag: [],
        description: "",
        nodeType: "Block",
      },
      /////////////////////////  BLOK KISMI SONU ///////////////////////////////////////////////////////////////
      ///////////////////////////  BUILDIG (BLOCKGRUP) KISMI ///////////////////////////////////////////////////////////////
      buildingInput: {
        code: BLOKGRUP?.BUILDING_TYPE,      
        name: BLOKGRUP?.BUILDING_TYPE_TEXT,
        projectName: [BigInt(BLOKGRUP?.BUSINESS_ENTITY).toString()],   //Duran varlık no (SAP den)
        projectDescription: BLOKGRUP?.BUSINESS_ENTITY_TEXT,     //Bölge adı (SAP den)
        phase: "<Kar merkezi>",    //Sap den kar merkezi bilgisi gelecek

        // EKSİKLER
        //toplam alan (space modülü yeni alan) , yeşil alan , kiralanabilir alan( sadece wintegratioda olacak) 
        // (space modülünde yeni alan ) tvfMahalNo (space modülde mimari kod alanına gelecek)
    
        category:"",
        areaMeasurement:0,
        address:"",
        images:[],
        status:"FacilityStatus1",
        owner:"",
        operator: "",
        contractor:"",
        handoverDate: "1970-01-01T21.00.00.000Z",
        operationStartDate: "1970-01-01T21.00.00.000Z",
        warrantyExpireDate: "1970-01-01T21.00.00.000Z",
        documents: [],
        tag: ["bg"],
        description: "",
        nodeType: "Building",
        siteDescription: "",
        siteName: "IFM",
        ///////////////////////////  BUILDIG (BLOCKGRUP) KISMI SONU///////////////////////////////////////////////////////////////
      }
  }
 //await this.kafkaService.producerSendMessage('facilityStructureOtheSourceIntegration', JSON.stringify(facilityStructureInput));
 const createStructureUrl = await this.configService.get('CREATE_FACILITY_URL');

 const result = await this.httpService.post(createStructureUrl, facilityStructureInput, {authorization:'Bearer '+token}); 
 return {TRANSACTION_ID, SUCCESS: true}

//  const createdNodeWithUID = await this.MAHALTYPEModel.find({
//   selectionSet: `{
//      uid
//   }`,
//   where: {
//     key: createdMahal?.mahaltypes?.[0]?.key
//   }
//  })

//  return {transaction_id: TRANSACTION_ID, transaction_type: TRANSACTION_TYPE, 
//   windesk_id: createdNodeWithUID?.[0]?.uid} 

 }
  catch (error){
     
    throw error;
  }
 }
async handleUserLogin() {
      try {
          
          const userUrlInEnv = await this.configService.get('USER_URL');
          console.log("USER_URL===================================",userUrlInEnv)
          let userUrlarray = userUrlInEnv.split('/');
          const userUrl = userUrlarray[0] + '//' + userUrlarray[2]+ '/'+ userUrlarray[3];
           console.log("userUrl===================================",userUrl)
          const username = await this.configService.get('WORKORDER_USER_NAME'); 
          const password = await this.configService.get('WORKORDER_USER_PASS');
          console.log("username===================================",username)
          console.log("password===================================",password?.split('')[0]+'*************')
          const loginResponse = await this.httpService.post(
            userUrl+'/login',
            {
              username,
              password,
            },
            {}
          );
          if (loginResponse) {
            console.log("loginResponse===============================GELDİ====")
          }
          return loginResponse.access_token;
      } catch (e) {
        throw e;
      }
    }
}
