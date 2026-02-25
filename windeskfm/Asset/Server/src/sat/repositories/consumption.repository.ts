/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { BlockInterface } from 'src/common/interface/block.interface';
import { CreateBlockHeadersDto } from '../dto/create.block.header.dto';
import { BlockHeader } from '../entities/block.header.entity';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { CreateBlockMaterialDto } from '../dto/create.block.material.dto';
import {
  invalid_classification,
  invalid_request,
  node_not_foundV2,
  null_valuev2,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { InvalidRequest, NodeNotFound, WrongIdProvided } from 'src/common/bad.request.exception';
import { ConfigService } from '@nestjs/config';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import * as moment from 'moment';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { MaterialTypeEnum } from 'src/common/const/sat.enum';
import { Material } from '../entities/material.entity ';
import { generateHeaderId } from 'src/common/func/generate.id';
import { SatStatus } from 'src/common/const/sat.status.enum';
import { SatMaterialStatus } from 'src/common/const/sat.material.status.enum';
import { DeleteBlockRequestDto } from '../dto/delete.block.request.dto';
import { ConsumptionInterface } from 'src/common/interface/consumption.interface';
import { CreateConsumptionHeadersDto } from '../dto/create.consumption.header.dto';
import { ConsumptionHeader } from '../entities/consumption.header.entity';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { CreateConsumptionMaterialDto } from '../dto/create.consumption.material.dto';
import { MaterialConsumptionDto } from '../dto/material.consumption.dto';
import { Spare } from 'src/spare/entities/spare.entity';
import { consumptionCreateKafkaTopicArray, consumptionVirtualProps } from 'src/common/const/virtual.node.properties';
import { avaiableCreateVirtualPropsGetter } from 'src/common/func/virtual.node.props.functions';
import { Component } from 'src/component/entities/component.entity';
import { Resource } from 'src/resources/entities/resources.entity';
import { SpareService } from 'src/spare/services/spare.service';
import {
  SpareAmountUpdateDto,
  SpareMultipleAmountUpdateDto,
  UpdateSpareAmountDto,
} from '../dto/update.spare.component.dto';
import { SpareAddToWareHouseInput } from 'src/graphql/gql-types';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class ConsumptionRepository implements ConsumptionInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    // private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly kafkaService: NestKafkaService,
    private readonly spareService: SpareService,
    private readonly i18n: I18nService,
  ) {}

  async updateHeader(headerId: any, updateHeaderDto: any, header: any) {
    try {
      const { authorization } = header;
      const consumptionHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!consumptionHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (consumptionHeaderNode.properties.status === SatStatus.NEW) {
        const updatedHeader = await this.neo4jService.updateByIdAndFilter(
          consumptionHeaderNode.identity.low,
          consumptionHeaderNode.labels,
          { isDeleted: false },
          [],
          {
            ...updateHeaderDto,
          },
        );
        return updatedHeader;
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
        throw new HttpException(error, 500);
      }
    }
  }
  async removeHeader(headerId: any, header: any) {
    try {
      const consumptionHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!consumptionHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (consumptionHeaderNode.properties.status === SatStatus.NEW) {
        await this.neo4jService.updateByIdAndFilter(
          consumptionHeaderNode.identity.low,
          consumptionHeaderNode.labels,
          { isDeleted: false },
          [],
          { isDeleted: true },
        );

        return 'başarıyla silindi';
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
          } else {
            throw new HttpException(error, 400);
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
        throw new HttpException(error, 500);
      }
    }
  }

  async createHeader(createConsumptionHeadersDto: CreateConsumptionHeadersDto, header) {
    try {
      const { realm } = header;

      const consumptionHeaderEntity = new ConsumptionHeader();

      const consumptionHeaderObject = assignDtoPropToEntity(consumptionHeaderEntity, createConsumptionHeadersDto);

      consumptionHeaderObject['status'] = SatStatus.NEW;

      const consumptionRootNode = await this.neo4jService.findByLabelAndFilters(['ConsumptionHeaders'], { realm });

      const countHeader = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        consumptionRootNode[0].get('n').identity.low,
        consumptionRootNode[0].get('n').labels,
        {
          isDeleted: false,
        },
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      consumptionHeaderObject['documentNo'] = generateHeaderId(countHeader[0].get('count').low.toString(), 'SAPCON');

      const consumptionHeaderNode = await this.neo4jService.createNode(consumptionHeaderObject, [
        Neo4jLabelEnum.CONSUMPTIONHEADER,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        consumptionRootNode[0].get('n').identity.low,
        consumptionRootNode[0].get('n').labels,
        { isDeleted: false },
        consumptionHeaderNode.identity.low,
        consumptionHeaderNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId: createConsumptionHeadersDto.trId },
        RelationDirection.RIGHT,
      );
      return consumptionHeaderNode;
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
        throw new HttpException(error, 500);
      }
    }
  }
  async findHeadersNodesByRealm(header: any) {
    try {
      const { realm } = header;
      const consumptionRootNode = await this.neo4jService.findByLabelAndFilters(['ConsumptionHeaders'], { realm });

      let children = await this.neo4jService.findChildrensByIdAndFilters(
        consumptionRootNode[0].get('n').identity.low,
        consumptionRootNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const totalCount = children.length;

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        children[index].get('children').properties['id'] = children[index].get('children').identity.low;

        arr.push(children[index].get('children').properties);
      }
      const finalResponse = { ...consumptionRootNode[0].get('n').properties, totalCount, children: arr };
      return finalResponse;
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
        throw new HttpException(error, 500);
      }
    }
  }

  async findMaterialsNodesByHeadersId(headerId, header: any) {
    try {
      const { authorization } = header;
      const consumptionHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!consumptionHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      let children = await this.neo4jService.findChildrensByIdAndFilters(
        consumptionHeaderNode.identity.low,
        consumptionHeaderNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.CONSUMPTIONMATERIAL],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      // warehouse count change control !!!!!!!!
      for (let material of children) {
        const warehouseCount = await this.neo4jService.findChildrensByIdAndFilters(
          +material.get('children').properties.materialId,
          [material.get('children').properties.superSet],
          { isDeleted: false },
          [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );
        if (warehouseCount.length > 0) {
          this.neo4jService.updateByIdAndFilter(
            material.get('children').identity.low,
            material.get('children').labels,
            { isDeleted: false },
            [],
            { count: warehouseCount[0].get('parent').properties.count },
          );
          material.get('children').properties['count'] = warehouseCount[0].get('parent').properties.count;
        }
      }

      if (!children) {
        return { ...consumptionHeaderNode.properties, totalCount: 0, children: [] };
      }
      const totalCount = children.length;

      const finalResponse = {
        ...consumptionHeaderNode.properties,
        totalCount,
        children: children.map((material) => ({
          ...material.get('children').properties,
          id: material.get('children').identity.low,
        })),
      };

      return finalResponse;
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
        throw new HttpException(error, 500);
      }
    }
  }

  async materialProcess(headerId: string, createMaterialDto: CreateConsumptionMaterialDto, header) {
    const { authorization } = header;
    try {
      const consumptionHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!consumptionHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (consumptionHeaderNode.properties['status'] === SatStatus.NEW) {
        const prossesMaterials = createMaterialDto.createMaterialArr;

        //check material quantity is not bigger than stock

        for (let prossesMaterial of prossesMaterials) {
          if (prossesMaterial.consumptionCount > prossesMaterial.count) {
            throw new HttpException('Consumption Count cannot be greater than Warehouse Count', 400);
          }
        }

        const childrenConsumptionMaterial = await this.neo4jService.findChildrensByIdAndFilters(
          consumptionHeaderNode.identity.low,
          consumptionHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.CONSUMPTIONMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // update or delete materail
        for (let childConsumptionMaterial of childrenConsumptionMaterial) {
          childConsumptionMaterial.get('children').properties['id'] =
            childConsumptionMaterial.get('children').identity.low;

          const prossesMaterial = createMaterialDto.createMaterialArr.find(
            (createMaterial: any) =>
              createMaterial.materialId === childConsumptionMaterial.get('children').properties['materialId'] &&
              createMaterial.costCenter === childConsumptionMaterial.get('children').properties['costCenter'] &&
              createMaterial.location === childConsumptionMaterial.get('children').properties['location'],
          );

          // update
          if (prossesMaterial) {
            // if quantity change, it need update
            if (
              prossesMaterial.consumptionCount !==
              childConsumptionMaterial.get('children').properties['consumptionCount']
            ) {
              await this.neo4jService.updateByIdAndFilter(
                childConsumptionMaterial.get('children').identity.low,
                childConsumptionMaterial.get('children').labels,
                { isDeleted: false },
                [],
                {
                  consumptionCount: prossesMaterial.consumptionCount,
                },
              );
            }
          }
          // delete material
          else {
            await this.neo4jService.updateByIdAndFilter(
              childConsumptionMaterial.get('children').identity.low,
              childConsumptionMaterial.get('children').labels,
              { isDeleted: false },
              [],
              {
                isDeleted: true,
                trId: createMaterialDto.trId,
              },
            );
          }
        }

        // create new materials
        const createdMaterials = [];

        for (let prossesMaterial of prossesMaterials) {
          const childConsumptionMaterial = childrenConsumptionMaterial.find(
            (childConsumptionMaterial: any) =>
              prossesMaterial.materialId === childConsumptionMaterial.get('children').properties['materialId'] &&
              prossesMaterial.costCenter === childConsumptionMaterial.get('children').properties['costCenter'] &&
              prossesMaterial.location === childConsumptionMaterial.get('children').properties['location'],
          );
          if (!childConsumptionMaterial) {
            createdMaterials.push(prossesMaterial);
          }
        }

        for (let index = 0; index < createdMaterials.length; index++) {
          let materialNodeObject = new Material();

          materialNodeObject = assignDtoPropToEntity(materialNodeObject, createdMaterials[index]);

          materialNodeObject['trId'] = createMaterialDto.trId;

          const checkIsMaterialExists = await this.neo4jService.findByIdAndFilters(
            +createdMaterials[index].materialId,
            [createdMaterials[index].superSet],
            { isDeleted: false },
          );
          // material control

          if (!checkIsMaterialExists) {
            throw new HttpException(node_not_foundV2({}), 400);
          }
          // sadece kontrol edilecek

          // warehouse conrol
          const checkWareHouseExists = await this.neo4jService.findChildrensByIdAndFilters(
            checkIsMaterialExists.identity.low,
            checkIsMaterialExists.labels,
            {},
            [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );

          if (!checkWareHouseExists) {
            throw new HttpException(node_not_foundV2({}), 400);
          }

          materialNodeObject['warehouseName'] = checkWareHouseExists[0]['_fields'][1].properties.name;

          // creator control
          // const checkIsCreatorExists = await this.httpService.get(
          //   this.configService.get('CONTACT_URL') + `/${createdMaterials[index].creatorId} `,
          //   { authorization },
          // );

          // if (!checkIsCreatorExists) {
          //   throw new HttpException(node_not_foundV2({}), 400);
          // }
          // materialNodeObject['creatorName'] = checkIsCreatorExists.properties.name;
          materialNodeObject['creatorName'] = header.username;

          // location control

          const isSpaceExists = await this.httpService.post(
            this.configService.get('GET_STRUCTURE_URL_BY_KEY') + `/${createdMaterials[index].location}`,
            { labels: ['Space'] },
            { authorization },
          );

          materialNodeObject['spaceName'] = isSpaceExists.properties.name;

          // cost center control

          const checkCostCenterIsExists = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COSTCENTER], {
            key: createdMaterials[index].costCenter,
            isDeleted: false,
          });
          if (!checkCostCenterIsExists) {
            throw new HttpException(node_not_foundV2({}), 400);
          }
          materialNodeObject['costCenterName'] = checkCostCenterIsExists[0]['_fields'][0].properties.name;
          materialNodeObject['costCenterCode'] = checkCostCenterIsExists[0]['_fields'][0].properties.code;

          // create material node
          const materialNode = await this.neo4jService.createNode(materialNodeObject, [
            Neo4jLabelEnum.CONSUMPTIONMATERIAL,
          ]);

          // create relation between header and material
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            consumptionHeaderNode.identity.low,
            consumptionHeaderNode.labels,
            { isDeleted: false },
            materialNode.identity.low,
            materialNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false, trId: createMaterialDto.trId },
            RelationDirection.RIGHT,
          );
        }
        return prossesMaterials;
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    } catch (error) {
      console.log(error);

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
        throw new HttpException(error, 500);
      }
    }
  }

  async getStoredInNodesFromWareHouse(data: GetStoredInNodesDto, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization } = header;
      const { filterLabel, wareHouseId } = data;
      const wareHouseNodes = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
        {
          referenceId: wareHouseId,
          referenceLabel: ['WareHouse'],
          isDeleted: false,
        },
      );

      let children = [];

      for (let wareHouseNode of wareHouseNodes) {
        const storedInNodes = await this.findChildrensByIdAndFiltersAndRelationArrayWithPagination(
          wareHouseNode.get('n').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
          {},
          [],
          [filterLabel],
          { isDeleted: false },
          [],
          [RelationName.HAS_VIRTUAL_RELATION],
          { isDeleted: false },
          1,
          neo4jQuery,
        );

        const childrenOfWareHouse = await Promise.all(
          storedInNodes.map(async (item) => {
            item.get('children').properties['id'] = item.get('children').identity.low;

            if (item.get('children').properties['creatorId']) {
              let url =
                (await this.configService.get('CONTACT_URL')) + `/${item.get('children').properties['creatorId']}`;
              const mainUser = await this.httpService.get(url, { authorization });
              console.log(mainUser);
              item.get('children').properties['creatorName'] = mainUser.properties.name;
            }

            return item.get('children').properties;
          }),
        );
        children.push(...childrenOfWareHouse);
      }

      const finalResponse = { ...wareHouseNodes[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async consumption(headerId, header: any) {
    try {
      const { realm, authorization, language } = header;
      const consumptionHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!consumptionHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (consumptionHeaderNode.properties['status'] === SatStatus.NEW) {
        const childrenConsumptionMaterial = await this.neo4jService.findChildrensByIdAndFilters(
          consumptionHeaderNode.identity.low,
          consumptionHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.CONSUMPTIONMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        let requestBody = {
          GoodsmvtItem: [],
          GoodsmvtSerialnumber: [],
        };

        for (let consumptionMaterial of childrenConsumptionMaterial) {
          let { superSet, materialId, location, consumptionCount, creatorId, name, costCenterCode, description } =
            consumptionMaterial['_fields'][1].properties;

          if (superSet === 'Spare') {
            const getVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.VIRTUAL, superSet],
              { isDeleted: false },
              RelationName.WD_SPARE_OF,
              { isDeleted: false },
              1,
            );

            if (getVirtualNode.length == 0) {
              throw new HttpException(
                {
                  message: this.i18n.t('greet.SAP_MATERIAL', {
                    lang: language,
                  }),
                },
                404,
              );
            }

            const getWareHouse = await this.neo4jService.findChildrensByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
              { isDeleted: false },
              RelationName.STORED_IN,
              { isDeleted: false },
              1,
            );

            let spareBody = {};
            spareBody['id'] = materialId;
            spareBody['count'] = consumptionCount * -1;
            spareBody['externalNode'] = true;
            spareBody['labels'] = ['Spare'];
            spareBody['structure'] = {
              id: getWareHouse[0].get('children').properties?.referenceId.toString(),
              label: ['WareHouse'],
            };
            spareBody['supplier'] = creatorId ? creatorId.toString() : '12540';

            await this.spareService.spareAddToWareHouse(materialId, spareBody, header);

            let Material = getVirtualNode[0]['_fields'][1].properties.name;

            const getParent = await this.neo4jService.getParentByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.TYPE],
              { isDeleted: false },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );
            const typeNode = getParent['_fields'][0];
            const spareNode = getParent['_fields'][1];

            if (spareNode.properties.count < consumptionCount) {
              throw new HttpException('count must be greater than counconsumptionCount', 400);
            } else {
              const getStructure = await this.httpService.get(
                this.configService.get('GET_SPACE_OR_JOINTSPACE_URL') + `/${location}`,
                { authorization },
              );
              const newSpareNode = new Spare();
              let trId = 'tr_' + generateUuid();
              let structure = { id: getStructure.id, label: getStructure.labels };
              const spareFinalObject = assignDtoPropToEntity(newSpareNode, {
                count: consumptionCount,
                // creatorId,
                name,
                trId,
              });

              // yeni spare nodu
              const newSpare = await this.neo4jService.createNode(spareFinalObject, [Neo4jLabelEnum.SPARE]);

              let spareUrl = `${process.env.SPARE_URL}/${newSpare.identity.low}`;

              const createRelationWithType = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                typeNode.identity.low,
                typeNode.labels,
                {},
                newSpare.identity.low,
                newSpare.labels,
                {},
                'FOR_CONSUMPTION',
                { isDeleted: false },
              );

              const createRelationWithMainSpare = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                spareNode.identity.low,
                spareNode.labels,
                {},
                newSpare.identity.low,
                newSpare.labels,
                {},
                'FOR_CONSUMPTION',
                { isDeleted: false },
              );

              // const updateQuantityOfSpare = await this.neo4jService.updateByIdAndFilter(
              //   spareNode.identity.low,
              //   spareNode.labels,
              //   { isDeleted: false },
              //   [],
              //   { count: spareNode.properties.count - consumptionCount },
              // );

              //let structure={id:getStructure.identity.low,label:getStructure.label}

              const finalObjectArray = avaiableCreateVirtualPropsGetter(
                { ...spareFinalObject, structureType: 'Structure', structure },
                consumptionCreateKafkaTopicArray,
                consumptionVirtualProps,
              );

              await this.virtualNodeHandler.createVirtualNode(
                { id: newSpare.identity.low, label: newSpare.labels, trId: newSpare.properties.trId },
                spareUrl,
                finalObjectArray,
                header,
              );

              requestBody.GoodsmvtItem.push({
                Material: Material,
                Batch: description,
                EntryQnt: consumptionCount.toString(),
                EntryUom: 'ADT',
                Costcenter: costCenterCode,
                // Orderid: consumptionHeaderNode.properties.consumptionReason,
                Orderid: '',
                Vendor: '0000009843',
                Plant: '1100',
                StgeLoc: 'TK01',
              });
            }
          } else if (superSet === 'Resource') {
            const resourceNode = await this.neo4jService.findByIdAndFilters(+materialId, [superSet], {
              isDeleted: false,
            });

            const getVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.VIRTUAL, superSet],
              { isDeleted: false },
              RelationName.WD_RESOURCE_OF,
              { isDeleted: false },
              1,
            );
            let Material = getVirtualNode[0]['_fields'][1].properties.name;

            if (resourceNode.properties.count < consumptionCount) {
              throw new HttpException('count must be greater than counconsumptionCount', 400);
            } else {
              const getStructure = await this.httpService.get(
                this.configService.get('GET_SPACE_OR_JOINTSPACE_URL') + `/${location}`,
                { authorization },
              );
              let structure = { id: getStructure.id, label: getStructure.labels };

              const newResourceNode = new Resource();

              let trId = 'tr_' + generateUuid();

              const resourceFinalObject = assignDtoPropToEntity(newResourceNode, {
                count: consumptionCount,
                // creatorId,
                name,
                trId,
              });

              // yeni spare nodu
              const newResource = await this.neo4jService.createNode(resourceFinalObject, [Neo4jLabelEnum.RESOURCE]);

              let resourceUrl = `${process.env.RESOURCE_URL}/${newResource.identity.low}`;

              const createRelationWithMainResource = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                resourceNode.identity.low,
                resourceNode.labels,
                {},
                newResource.identity.low,
                newResource.labels,
                {},
                'FOR_CONSUMPTION',
                { isDeleted: false },
              );

              const updateQuantityOfResource = await this.neo4jService.updateByIdAndFilter(
                resourceNode.identity.low,
                resourceNode.labels,
                { isDeleted: false },
                [],
                { count: resourceNode.properties.count - consumptionCount },
              );

              const finalObjectArray = avaiableCreateVirtualPropsGetter(
                { ...resourceFinalObject, structureType: 'Structure', structure },
                consumptionCreateKafkaTopicArray,
                consumptionVirtualProps,
              );

              await this.virtualNodeHandler.createVirtualNode(
                { id: newResource.identity.low, label: newResource.labels, trId: newResource.properties.trId },
                resourceUrl,
                finalObjectArray,
                header,
              );

              requestBody.GoodsmvtItem.push({
                Material: Material,
                Batch: '',
                EntryQnt: consumptionCount.toString(),
                EntryUom: 'ADT',
                Costcenter: consumptionHeaderNode.properties.costCenterCode,
                // Orderid: consumptionHeaderNode.properties.consumptionReason,
                Orderid: '',
                Vendor: '0000009843',
                Plant: '1100',
                StgeLoc: 'TK01',
              });
            }
          } else {
            const getParent = await this.neo4jService.getParentByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.TYPE],
              { isDeleted: false },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );

            const getVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
              +materialId,
              [superSet],
              { isDeleted: false },
              [Neo4jLabelEnum.VIRTUAL, superSet],
              { isDeleted: false },
              RelationName.WD_SPARE_OF,
              { isDeleted: false },
              1,
            );

            let Material = getVirtualNode[0]['_fields'][1].properties.name;

            const typeNode = getParent['_fields'][0];
            const componentNode = getParent['_fields'][1];

            if (componentNode.properties.count < consumptionCount) {
              throw new HttpException('count must be greater than counconsumptionCount', 400);
            } else {
              const getStructure = await this.httpService.get(
                this.configService.get('GET_SPACE_OR_JOINTSPACE_URL') + `/${location}`,
                { authorization },
              );
              const newComponentNode = new Component();

              let trId = 'tr_' + generateUuid();

              let structure = { id: getStructure.id, label: getStructure.labels };

              const componentFinalObject = assignDtoPropToEntity(newComponentNode, {
                count: consumptionCount,
                // creatorId,
                name,
                trId,
              });

              // yeni spare nodu
              const newComponent = await this.neo4jService.createNode(componentFinalObject, [Neo4jLabelEnum.COMPONENT]);

              let componentUrl = `${process.env.COMPONENT_URL}/${newComponent.identity.low}`;

              const createRelationWithType = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                typeNode.identity.low,
                typeNode.labels,
                {},
                newComponent.identity.low,
                newComponent.labels,
                {},
                'FOR_CONSUMPTION',
                { isDeleted: false },
              );

              const createRelationWithMainComponent = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                componentNode.identity.low,
                componentNode.labels,
                {},
                newComponent.identity.low,
                newComponent.labels,
                {},
                'FOR_CONSUMPTION',
                { isDeleted: false },
              );

              const updateQuantityOfSpare = await this.neo4jService.updateByIdAndFilter(
                componentNode.identity.low,
                componentNode.labels,
                { isDeleted: false },
                [],
                { count: componentNode.properties.count - consumptionCount },
              );

              const finalObjectArray = avaiableCreateVirtualPropsGetter(
                { ...componentFinalObject, structureType: 'Structure', structure },
                consumptionCreateKafkaTopicArray,
                consumptionVirtualProps,
              );

              await this.virtualNodeHandler.createVirtualNode(
                { id: newComponent.identity.low, label: newComponent.labels, trId: newComponent.properties.trId },
                componentUrl,
                finalObjectArray,
                header,
              );

              requestBody.GoodsmvtItem.push({
                Material: Material,
                Batch: '',
                EntryQnt: consumptionCount.toString(),
                EntryUom: 'ADT',
                Costcenter: consumptionHeaderNode.properties.costCenterCode,
                // Orderid: consumptionHeaderNode.properties.consumptionReason,
                Orderid: '',
                Vendor: '0000009843',
                Plant: '1100',
                StgeLoc: 'TK01',
              });

              //requestBody.GoodsmvtSerialnumber.push({}]
            }
            // const updateHeaderNodeStatus =await this.neo4jService.updateByIdAndFilter(
            //   consumptionHeaderNode.identity.low,
            //   consumptionHeaderNode.labels,
            //   {isDeleted:false},
            //   [],
            //   {status:SatStatus.SENT})
          }
        }

        // wintegration istek

        const result = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + `/materialConsumption`,
          requestBody,
          { authorization },
        );

        await this.neo4jService.updateByIdAndFilter(
          consumptionHeaderNode.identity.low,
          consumptionHeaderNode.labels,
          { isDeleted: false },
          [],
          { status: SatStatus.SENT },
        );

        // const sendRequest = await this.httpService.post(
        //   this.configService.get('WINTEGRATION_SAT_CONSUMPTION_URL'),
        //    requestBody ,
        //   { authorization },
        // );
        return result;
      } else {
        throw new HttpException(invalid_request({ id: '3' }), 400);
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  //? neo4j ye eklenecekk
  async findChildrensByIdAndFiltersAndRelationArrayWithPagination(
    root_id: string,
    root_labels: string[] = [''],
    root_filters: object = {},
    root_exculuded_labels: string[] = [''],
    children_labels: Array<string> = [],
    children_filters: object = {},
    children_exculuded_labels: string[] = [''],
    relation_names: string[],
    relation_filters: object = {},
    relation_depth: number | '',
    queryObject: queryObjectType,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_names) {
        throw new HttpException('required_fields_must_entered', 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(root_exculuded_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);
      let parameters = { root_id, ...queryObject };
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `<-[r:${await this.neo4jService.relationArray(relation_names)}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]-(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        `  WHERE  id(n) = $root_id `;
      if (rootExcludedLabelsWithoutEmptyString && rootExcludedLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('n', rootExcludedLabelsWithoutEmptyString);
      }
      if (childrenExcludedLabelsLabelsWithoutEmptyString && childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString);
      }
      cypher = cypher + ` RETURN n as parent,m as children, r as relation `;
      if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
        cypher =
          cypher +
          dynamicOrderByColumnAdder('m', queryObject.orderByColumn) +
          ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
      } else {
        cypher = cypher + ` SKIP $skip LIMIT $limit `;
      }

      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = {
        ...parameters,
        ...children_filters,
        ...relation_filters,
        ...root_filters,
      };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
