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
import { ReturnInterface } from 'src/common/interface/return.interface';
import { CreateReturnHeadersDto } from '../dto/create.return.header.dto';
import { ReturnHeader } from '../entities/return.header.entity';
import { GetStoredInNodesDto } from '../dto/get.virtual.nodes.dto';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { CreateReturnMaterialDto } from '../dto/create.return.material.dto';

@Injectable()
export class ReturnRepository implements ReturnInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    // private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly kafkaService: NestKafkaService,
  ) {}

  async updateHeader(headerId: any, updateHeaderDto: any, header: any) {
    try {
      const { authorization } = header;
      const returnHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!returnHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (returnHeaderNode.properties.status === SatStatus.NEW) {
        const updatedHeader = await this.neo4jService.updateByIdAndFilter(
          returnHeaderNode.identity.low,
          returnHeaderNode.labels,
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
      const returnHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!returnHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (returnHeaderNode.properties.status === SatStatus.NEW) {
        await this.neo4jService.updateByIdAndFilter(
          returnHeaderNode.identity.low,
          returnHeaderNode.labels,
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

  async createHeader(createReturnHeadersDto: CreateReturnHeadersDto, header) {
    try {
      const { realm } = header;

      const returnHeaderEntity = new ReturnHeader();

      const returnHeaderObject = assignDtoPropToEntity(returnHeaderEntity, createReturnHeadersDto);

      returnHeaderObject['status'] = SatStatus.NEW;

      const returnRootNode = await this.neo4jService.findByLabelAndFilters(['ReturnHeaders'], { realm });

      const countHeader = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        returnRootNode[0].get('n').identity.low,
        returnRootNode[0].get('n').labels,
        {
          isDeleted: false,
        },
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      returnHeaderObject['documentNo'] = generateHeaderId(countHeader[0].get('count').low.toString(), 'SAPCON');

      const returnHeaderNode = await this.neo4jService.createNode(returnHeaderObject, [
        Neo4jLabelEnum.CONSUMPTIONHEADER,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        returnRootNode[0].get('n').identity.low,
        returnRootNode[0].get('n').labels,
        { isDeleted: false },
        returnHeaderNode.identity.low,
        returnHeaderNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId: createReturnHeadersDto.trId },
        RelationDirection.RIGHT,
      );
      return returnHeaderNode;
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
      const returnRootNode = await this.neo4jService.findByLabelAndFilters(['ReturnHeaders'], { realm });

      let children = await this.neo4jService.findChildrensByIdAndFilters(
        returnRootNode[0].get('n').identity.low,
        returnRootNode[0].get('n').labels,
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
      const finalResponse = { ...returnRootNode[0].get('n').properties, totalCount, children: arr };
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
      const returnHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!returnHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      let children = await this.neo4jService.findChildrensByIdAndFilters(
        returnHeaderNode.identity.low,
        returnHeaderNode.labels,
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
          [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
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
        return { ...returnHeaderNode.properties, totalCount: 0, children: [] };
      }
      const totalCount = children.length;

      const finalResponse = {
        ...returnHeaderNode.properties,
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

  async materialProcess(headerId: string, createMaterialDto: CreateReturnMaterialDto, header) {
    const { authorization } = header;
    try {
      const returnHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!returnHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (returnHeaderNode.properties['status'] === SatStatus.NEW) {
        const prossesMaterials = createMaterialDto.createMaterialArr;

        //check material quantity is not bigger than stock

        for (let prossesMaterial of prossesMaterials) {
          if (prossesMaterial.returnCount > prossesMaterial.count) {
            throw new HttpException('Return Count cannot be greater than Warehouse Count', 400);
          }
        }

        const childrenReturnMaterial = await this.neo4jService.findChildrensByIdAndFilters(
          returnHeaderNode.identity.low,
          returnHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.CONSUMPTIONMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // update or delete materail
        for (let childReturnMaterial of childrenReturnMaterial) {
          childReturnMaterial.get('children').properties['id'] = childReturnMaterial.get('children').identity.low;

          const prossesMaterial = createMaterialDto.createMaterialArr.find(
            (createMaterial: any) =>
              createMaterial.materialId === childReturnMaterial.get('children').properties['materialId'] &&
              createMaterial.costCenter === childReturnMaterial.get('children').properties['costCenter'] &&
              createMaterial.location === childReturnMaterial.get('children').properties['location'],
          );

          // update
          if (prossesMaterial) {
            // if quantity change, it need update
            if (prossesMaterial.returnCount !== childReturnMaterial.get('children').properties['returnCount']) {
              await this.neo4jService.updateByIdAndFilter(
                childReturnMaterial.get('children').identity.low,
                childReturnMaterial.get('children').labels,
                { isDeleted: false },
                [],
                {
                  returnCount: prossesMaterial.returnCount,
                },
              );
            }
          }
          // delete material
          else {
            await this.neo4jService.updateByIdAndFilter(
              childReturnMaterial.get('children').identity.low,
              childReturnMaterial.get('children').labels,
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
          const childReturnMaterial = childrenReturnMaterial.find(
            (childReturnMaterial: any) =>
              prossesMaterial.materialId === childReturnMaterial.get('children').properties['materialId'] &&
              prossesMaterial.costCenter === childReturnMaterial.get('children').properties['costCenter'] &&
              prossesMaterial.location === childReturnMaterial.get('children').properties['location'],
          );
          if (!childReturnMaterial) {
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
            [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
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
          const checkIsCreatorExists = await this.httpService.get(
            this.configService.get('CONTACT_URL') + `/${createdMaterials[index].creatorId} `,
            { authorization },
          );

          if (!checkIsCreatorExists) {
            throw new HttpException(node_not_foundV2({}), 400);
          }
          materialNodeObject['creatorName'] = checkIsCreatorExists.properties.name;

          // location control

          const isSpaceExists = await this.httpService.post(
            this.configService.get('STRUCTURE_URL') + `/labels/${createdMaterials[index].location}`,
            {},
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
            returnHeaderNode.identity.low,
            returnHeaderNode.labels,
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
      const wareHouseNode = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
        {
          referenceId: wareHouseId,
          referenceLabel: ['WareHouse'],
          isDeleted: false,
        },
      );

      const storedInNodes = await this.findChildrensByIdAndFiltersAndRelationArrayWithPagination(
        wareHouseNode[0].get('n').identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
        {},
        [],
        [filterLabel],
        { isDeleted: false },
        [],
        [RelationName.STORED_IN],
        { isDeleted: false },
        1,
        neo4jQuery,
      );

      const children = await Promise.all(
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

      const finalResponse = { ...wareHouseNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async returnRequest(headerId, header: any) {
    try {
      const { realm, authorization } = header;
      const returnHeaderNode = await this.neo4jService.findByIdAndFilters(
        +headerId,
        [Neo4jLabelEnum.CONSUMPTIONHEADER],
        {
          isDeleted: false,
        },
      );
      if (!returnHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (returnHeaderNode.properties['status'] === SatStatus.NEW) {
        const childrenReturnMaterial = await this.neo4jService.findChildrensByIdAndFilters(
          returnHeaderNode.identity.low,
          returnHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.CONSUMPTIONMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        for (let returnMaterial of childrenReturnMaterial) {
          // ıvır zıvırlar
          // header node status guncelle, SatStatus.SENT
          // wintegration istek
        }
      } else {
        throw new HttpException(invalid_request({ id: '3' }), 400);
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
