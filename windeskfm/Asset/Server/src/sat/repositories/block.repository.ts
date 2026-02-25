/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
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

@Injectable()
export class BlockRepository implements BlockInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    // private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly kafkaService: NestKafkaService,
  ) {}

  async createBlockRequest(headerId: any, header: any) {
    try {
      const { authorization } = header;
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (blockHeaderNode.properties.status === SatStatus.NEW) {
        // find materials of header
        let materials = await this.neo4jService.findChildrensByIdAndFilters(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.BLOCKMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        const requestBody = {
          headerText: blockHeaderNode.properties.documentNo,
          headerId: blockHeaderNode.identity.low.toString(),
          createBlockMaterialArr: materials.map((material) => ({
            quantity: material.get('children').properties.quantity.toString(),
            typeCode: material.get('children').properties.type_code,
            superSet:
              material.get('children').properties.type.charAt(0).toUpperCase() +
              material.get('children').properties.type.slice(1),
            storage: material.get('children').properties.storage,
            return: '',
          })),
        };

        const resultRequest = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + '/blockMaterial',
          requestBody,
          {
            authorization,
          },
        );

        const updatedHeader = await this.neo4jService.updateByIdAndFilter(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
          { isDeleted: false },
          [],
          {
            status: SatStatus.SENT,
            etNumber: resultRequest.etNumber,
          },
        );

        // update sat materials status
        for (let material of materials) {
          await this.neo4jService.updateByIdAndFilter(
            material.get('children').identity.low,
            material.get('children').labels,
            { isDeleted: false },
            [],
            {
              status: SatMaterialStatus.SAP_GONDERILDI,
            },
          );
        }

        return updatedHeader;
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    } catch (error) {
      console.log(error);

      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
          throw new HttpException(error, 400);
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

  async deleteBlockRequest(headerId: string, deleteBlockRequestDto: DeleteBlockRequestDto, header) {
    const { authorization, realm } = header;
    try {
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });

      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (blockHeaderNode.properties.status === SatStatus.SENT) {
        const children = await this.neo4jService.findChildrensByIdAndFilters(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.BLOCKMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // find sat materials in deleteSatRequestDto.deleteSatRequestArr
        const blockMaterials = children.filter((material) => {
          return deleteBlockRequestDto.deleteBlockRequestArr.some(
            (blockMaterial) => blockMaterial.id === material.get('children').identity.low.toString(),
          );
        });

        const requestBody = {
          headerText: blockHeaderNode.properties.documentNo,
          headerId: blockHeaderNode.identity.low.toString(),
          createBlockMaterialArr: blockMaterials.map((material) => ({
            quantity: material.get('children').properties.quantity.toString(),
            typeCode: material.get('children').properties.type_code,
            superSet:
              material.get('children').properties.type.charAt(0).toUpperCase() +
              material.get('children').properties.type.slice(1),
            storage: material.get('children').properties.storage,
            return: 'X',
          })),
        };

        const response = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + '/blockMaterial',
          requestBody,
          {
            authorization,
          },
        );

        if (response.status !== 200) {
          throw new HttpException(response, 400);
        }

        const result = [];

        // update sat materials
        for (let deletedMaterial of blockMaterials) {
          await this.neo4jService.updateByIdAndFilter(
            deletedMaterial.get('children').identity.low,
            deletedMaterial.get('children').labels,
            {},
            [],
            {
              status: 'Bloke Kaldırıldı',
            },
          );
          result.push(deletedMaterial.get('children'));
        }
        return { message: response.result, result };
      } else {
        throw new HttpException(null_valuev2({ id: '2' }), 400);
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

  async updateHeader(headerId: any, updateHeaderDto: any, header: any) {
    try {
      const { authorization } = header;
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (blockHeaderNode.properties.status === SatStatus.NEW) {
        const updatedHeader = await this.neo4jService.updateByIdAndFilter(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
          { isDeleted: false },
          [],
          {
            ...updateHeaderDto,
            requesting: blockHeaderNode.properties.requesting,
            requesterName: blockHeaderNode.properties.requesterName,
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
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (blockHeaderNode.properties.status === SatStatus.NEW) {
        await this.neo4jService.updateByIdAndFilter(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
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
  async findMaterialsNodesByHeadersId(headerId: string, header: any, neo4jQuery: any) {
    try {
      const { authorization } = header;
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      let children = await this.neo4jService.findChildrensByIdAndFilters(
        blockHeaderNode.identity.low,
        blockHeaderNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.BLOCKMATERIAL],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      // check material stock is changed
      for (let childMaterial of children) {
        const materialStock = await this.httpService
          .get(
            this.configService.get('WINTEGRATION_SAP_URL') +
              '/stockInformation/' +
              childMaterial.get('children').properties.type_code,
            { authorization },
          )
          .then((res) => res)
          .catch((err) => err);
        const findStockMaterial = materialStock.EtStok
          ? materialStock.EtStok.find((stock: any) => stock.Lgort == childMaterial.get('children').properties.storage)
          : null;
        if (findStockMaterial) {
          if (findStockMaterial.Labst != childMaterial.get('children').properties.stock) {
            await this.neo4jService.updateByIdAndFilter(
              childMaterial.get('children').identity.low,
              childMaterial.get('children').labels,
              { isDeleted: false },
              [],
              { stock: findStockMaterial.Labst },
            );
          }
        } else {
          await this.neo4jService.updateByIdAndFilter(
            childMaterial.get('children').identity.low,
            childMaterial.get('children').labels,
            { isDeleted: false },
            [],
            { stock: 0 },
          );
        }
      }

      if (!children) {
        return { ...blockHeaderNode.properties, totalCount: 0, children: [] };
      }
      const totalCount = children.length;
      neo4jQuery.skip = (neo4jQuery.page - 1) * neo4jQuery.limit;
      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = {
        ...blockHeaderNode.properties,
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
  async createMaterialForHeaders(headerId: string, createMaterialDto: CreateBlockMaterialDto, header: any) {
    const { authorization } = header;
    try {
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (blockHeaderNode.properties['status'] === SatStatus.NEW) {
        let createdMaterials = [];

        const wintegrationTypes = await this.httpService.post(
          this.configService.get('WINTEGRATION_GET_TYPES_URL'),
          {
            typeGetArray: createMaterialDto.createMaterialArr.map((createMaterial: any) => ({
              id: createMaterial.materialId,
              superSet: createMaterial.type.charAt(0).toUpperCase() + createMaterial.type.slice(1),
            })),
          },
          { authorization },
        );

        for (let index = 0; index < createMaterialDto.createMaterialArr.length; index++) {
          // spare | resource | component check   --  START
          if (createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.SPARE) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else if (createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.RESOURCE) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else if (createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.COMPONENT) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else {
            throw new HttpException(invalid_request({ id: '2' }), 400);
          }
          // spare | resource | component check  --  END

          let materialNodeObject = new Material();

          materialNodeObject = assignDtoPropToEntity(materialNodeObject, createMaterialDto.createMaterialArr[index]);

          materialNodeObject['trId'] = createMaterialDto.trId;
          materialNodeObject['name'] = wintegrationTypes[index].properties.type_name;
          materialNodeObject['headerText'] = blockHeaderNode.properties['documentNo'];

          // create material node
          const materialNode = await this.neo4jService.createNode(materialNodeObject, [Neo4jLabelEnum.BLOCKMATERIAL]);

          // create relation between header and material
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            blockHeaderNode.identity.low,
            blockHeaderNode.labels,
            { isDeleted: false },
            materialNode.identity.low,
            materialNode.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false, trId: createMaterialDto.trId },
            RelationDirection.RIGHT,
          );

          createdMaterials.push(materialNode);
        }
        return createdMaterials;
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

  async materialProcess(headerId: string, createMaterialDto: CreateBlockMaterialDto, header) {
    const { authorization } = header;
    try {
      const blockHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.BLOCKHEADER], {
        isDeleted: false,
      });
      if (!blockHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (blockHeaderNode.properties['status'] === SatStatus.NEW) {
        const prossesMaterials = createMaterialDto.createMaterialArr;

        //check material quantity is not bigger than stock

        for (let prossesMaterial of prossesMaterials) {
          if (prossesMaterial.quantity > prossesMaterial.stock) {
            throw new HttpException('Quantity cannot be greater than stock', 400);
          }
        }

        const childrenBlockMaterial = await this.neo4jService.findChildrensByIdAndFilters(
          blockHeaderNode.identity.low,
          blockHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.BLOCKMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // update or delete materail
        for (let childBlockMaterial of childrenBlockMaterial) {
          childBlockMaterial.get('children').properties['id'] = childBlockMaterial.get('children').identity.low;

          const prossesMaterial = createMaterialDto.createMaterialArr.find(
            (createMaterial: any) =>
              createMaterial.type_code === childBlockMaterial.get('children').properties['type_code'] &&
              createMaterial.storage === childBlockMaterial.get('children').properties['storage'],
          );

          // update
          if (prossesMaterial) {
            // if quantity change, it need update
            if (prossesMaterial.quantity !== childBlockMaterial.get('children').properties['quantity']) {
              await this.neo4jService.updateByIdAndFilter(
                childBlockMaterial.get('children').identity.low,
                childBlockMaterial.get('children').labels,
                { isDeleted: false },
                [],
                {
                  quantity: prossesMaterial.quantity,
                },
              );
            }
          }
          // delete material
          else {
            await this.neo4jService.updateByIdAndFilter(
              childBlockMaterial.get('children').identity.low,
              childBlockMaterial.get('children').labels,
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
          const childBlockMaterial = childrenBlockMaterial.find(
            (childBlockMaterial: any) =>
              prossesMaterial.type_code === childBlockMaterial.get('children').properties['type_code'] &&
              prossesMaterial.storage === childBlockMaterial.get('children').properties['storage'],
          );
          if (!childBlockMaterial) {
            createdMaterials.push(prossesMaterial);
          }
        }

        const wintegrationTypes = await this.httpService.post(
          this.configService.get('WINTEGRATION_GET_TYPES_URL'),
          {
            typeGetArray: createdMaterials.map((createMaterial: any) => ({
              id: createMaterial.materialId,
              superSet: createMaterial.type.charAt(0).toUpperCase() + createMaterial.type.slice(1),
            })),
          },
          { authorization },
        );

        //

        for (let index = 0; index < createdMaterials.length; index++) {
          // spare | resource | component check   --  START
          if (createdMaterials[index].type === MaterialTypeEnum.SPARE) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else if (createdMaterials[index].type === MaterialTypeEnum.RESOURCE) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else if (createdMaterials[index].type === MaterialTypeEnum.COMPONENT) {
            if (!wintegrationTypes[index]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
          } else {
            throw new HttpException(invalid_request({ id: '2' }), 400);
          }
          // spare | resource | component check  --  END

          let materialNodeObject = new Material();

          materialNodeObject = assignDtoPropToEntity(materialNodeObject, createdMaterials[index]);

          materialNodeObject['trId'] = createMaterialDto.trId;
          materialNodeObject['name'] = wintegrationTypes[index].properties.type_name;
          materialNodeObject['headerText'] = blockHeaderNode.properties['documentNo'];

          // create material node
          const materialNode = await this.neo4jService.createNode(materialNodeObject, [Neo4jLabelEnum.BLOCKMATERIAL]);

          // create relation between header and material
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            blockHeaderNode.identity.low,
            blockHeaderNode.labels,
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

  async createHeader(createBlockHeaderDto: CreateBlockHeadersDto, header) {
    try {
      const { realm, user: userHeader } = header;

      let user;
      if (userHeader) {
        user = JSON.parse(userHeader);
      }

      // interceptor yazıldıktan sonra değiştirişmesi lazım
      if (!user) {
        user = {
          id: '4adcca86-3981-4016-9421-2baaeacc518f',
          username: 'user1',
          email: 'atamer.atalay@signumtte.com',
          locale: 'tr',
        };
      }

      createBlockHeaderDto.requesting = user.id;
      createBlockHeaderDto.requesterName = user.username;

      const blockHeaderEntity = new BlockHeader();

      const blockHeaderObject = assignDtoPropToEntity(blockHeaderEntity, createBlockHeaderDto);

      blockHeaderObject['status'] = SatStatus.NEW;

      const blockRootNode = await this.neo4jService.findByLabelAndFilters(['BlockHeaders'], { realm });

      const countHeader = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        blockRootNode[0].get('n').identity.low,
        blockRootNode[0].get('n').labels,
        {
          isDeleted: false,
        },
        [Neo4jLabelEnum.BLOCKHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      blockHeaderObject['documentNo'] = generateHeaderId(countHeader[0].get('count').low.toString(), 'SAPBLOCK');

      const blockHeaderNode = await this.neo4jService.createNode(blockHeaderObject, [Neo4jLabelEnum.BLOCKHEADER]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        blockRootNode[0].get('n').identity.low,
        blockRootNode[0].get('n').labels,
        { isDeleted: false },
        blockHeaderNode.identity.low,
        blockHeaderNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId: createBlockHeaderDto.trId },
        RelationDirection.RIGHT,
      );
      return blockHeaderNode;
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
  async findHeadersNodesByRealm(header: any, neo4jQuery: any) {
    try {
      const { realm, authorization } = header;
      const satRootNode = await this.neo4jService.findByLabelAndFilters(['BlockHeaders'], { realm });

      let children = await this.neo4jService.findChildrensByIdAndFilters(
        satRootNode[0].get('n').identity.low,
        satRootNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.BLOCKHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const totalCount = children.length;
      neo4jQuery.skip = (neo4jQuery.page - 1) * neo4jQuery.limit;
      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        children[index].get('children').properties['id'] = children[index].get('children').identity.low;

        arr.push(children[index].get('children').properties);
      }
      const finalResponse = { ...satRootNode[0].get('n').properties, totalCount, children: arr };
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
}
