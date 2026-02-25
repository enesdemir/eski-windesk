/* eslint-disable @typescript-eslint/no-unused-vars */
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SatInterface } from 'src/common/interface/sat.interface ';
import { CreateHeadersDto } from '../dto/create.header.dto';
import { SatHeader } from '../entities/header.entity';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { CreateOrderMaterialDto } from '../dto/create.order.material.dto';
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
import { SatResponseDto } from '../dto/sat.response.dto';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { ResourceEntity, SpareEntity, TypeEntity } from '../entities/spare.entity';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import * as moment from 'moment';
import { avaiableCreateVirtualPropsGetter } from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { MaterialTypeEnum } from 'src/common/const/sat.enum';
import { Material } from '../entities/material.entity ';
import { generateHeaderId, generatePreqItemId } from 'src/common/func/generate.id';
import { SatStatus } from 'src/common/const/sat.status.enum';
import { SatRequest } from '../entities/sat.request.entity';
import { DeleteSatRequestDto } from '../dto/delete.sat.request.dto';
import { SatMaterialStatus } from 'src/common/const/sat.material.status.enum';
import { UpdateSatRequestDto } from '../dto/update.sat.request.dto';

@Injectable()
export class SatRepository implements SatInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    // private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly kafkaService: NestKafkaService,
  ) {}

  async orderResponse(satResponseDto: SatResponseDto, header: any) {
    try {
      const { documentNo, pid } = satResponseDto;
      const satHeaderNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.SATHEADER], { pid });

      if (!satHeaderNode || satHeaderNode.length === 0) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (satHeaderNode[0].get('n').properties.status === 'gönderildi') {
        await this.neo4jService.updateByIdAndFilter(
          satHeaderNode[0].get('n').identity.low,
          satHeaderNode[0].get('n').labels,
          { isDeleted: false },
          [],
          { status: 'tamamlandı', documentNo },
        );
        return { message: 'başarılı bir şekilde kaydedildi', code: 200 };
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
  async updateHeader(headerId: any, updateHeaderDto: any, header: any) {
    try {
      const { authorization } = header;
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });
      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (satHeaderNode.properties.status === SatStatus.NEW) {
        const updatedHeader = await this.neo4jService.updateByIdAndFilter(
          satHeaderNode.identity.low,
          satHeaderNode.labels,
          { isDeleted: false },
          [],
          {
            ...updateHeaderDto,
            requesting: satHeaderNode.properties.requesting,
            requesterName: satHeaderNode.properties.requesterName,
            status: SatStatus.NEW,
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
  async removeMaterial(headerId: any, materialId: any, header: any) {
    try {
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });
      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (satHeaderNode.properties.status === SatStatus.NEW) {
        const children = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
          satHeaderNode.identity.low,
          [Neo4jLabelEnum.SATHEADER],
          { isDeleted: false },
          +materialId,
          [Neo4jLabelEnum.SATMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // check material have relation with header
        if (children.length === 0) {
          throw new HttpException(node_not_foundV2({}), 400);
        }

        const materialNode = await this.neo4jService.findByIdAndFilters(+materialId, [Neo4jLabelEnum.SATMATERIAL], {
          isDeleted: false,
        });

        await this.neo4jService.updateByIdAndFilter(
          materialNode.identity.low,
          materialNode.labels,
          { isDeleted: false },
          [],
          { isDeleted: true },
        );

        return { message: 'başarılı bir şekilde silindi', code: 200 };
      } else {
        throw new HttpException(invalid_request({ id: '2' }), 400);
      }
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        if (code >= 1000 && code <= 1999) {
        } else if (code >= 5000 && code <= 5999) {
          if (error.response?.code == CustomAssetError.INVALID_REQUEST) {
            throw new HttpException({ key: I18NEnums.INVALID_REQUEST, args: {} }, HttpStatus.BAD_REQUEST);
          } else {
            throw new HttpException(error, 400);
          }
        } else if (code >= 9500 && code <= 9750) {
          if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
            throw new HttpException({ key: I18NEnums.NODE_NOT_FOUND, args: {} }, HttpStatus.BAD_REQUEST);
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
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });
      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (satHeaderNode.properties.status === SatStatus.NEW) {
        await this.neo4jService.updateByIdAndFilter(
          satHeaderNode.identity.low,
          satHeaderNode.labels,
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
  async createSatRequest(headerId: any, header: any) {
    const { authorization, realm } = header;
    try {
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });

      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (satHeaderNode.properties.status === SatStatus.NEW) {
        const children = await this.neo4jService.findChildrensByIdAndFilters(
          satHeaderNode.identity.low,
          satHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.SATMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        if (children.length > 0) {
          const requestBody = {
            headerId: satHeaderNode.identity.low.toString(),
            createSapSatRequestArr: children.map((material) => {
              const materialProperties = material.get('children').properties;

              let materialBody = {
                superSet: materialProperties.type.charAt(0).toUpperCase() + materialProperties.type.slice(1),
                satType: materialProperties.type === 'service' ? 'Service' : 'Material',
                purchaseGroupCode: '',
                // materialGroupCode: '',
                currency: '',
                preqItem: materialProperties.preqItem,
                quantity: materialProperties.quantity,
                preqPrice: materialProperties.preqPrice,
                typeCode: materialProperties.type_code || ' ',
                materialUsage: materialProperties.accountAssignment,
                materialNodeId: material.get('children').identity.low.toString(),
                serialNo: materialProperties.serialNo,
                orderId: materialProperties.orderIdCode,
                costCenter: materialProperties.costCenterCode,
                // matlGroup: materialProperties.materialGroupCode,
                materialGroup: materialProperties.materialGroupCode,
                shortText: materialProperties.shortText,
              };

              return materialBody;
            }),
          };

          const response = await this.httpService.post(
            this.configService.get('WINTEGRATION_CREATE_SAT_REQUEST_URL'),
            requestBody,
            { authorization },
          );

          // update sat header
          await this.neo4jService.updateByIdAndFilter(
            satHeaderNode.identity.low,
            satHeaderNode.labels,
            { isDeleted: false },
            [],
            {
              status: SatStatus.SENT,
              etNumber: response.result.EtNumber[0],
            },
          );

          // update sat materials status
          for (let material of children) {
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

          return response;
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

  async deleteSatRequest(headerId: string, deleteSatRequestDto: DeleteSatRequestDto, header: any) {
    const { authorization, realm } = header;
    try {
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });

      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }

      if (satHeaderNode.properties.status === SatStatus.SENT) {
        const children = await this.neo4jService.findChildrensByIdAndFilters(
          satHeaderNode.identity.low,
          satHeaderNode.labels,
          { isDeleted: false },
          [Neo4jLabelEnum.SATMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        // find sat materials in deleteSatRequestDto.deleteSatRequestArr
        const satMaterials = children.filter((material) => {
          return deleteSatRequestDto.deleteSatRequestArr.some(
            (satMaterial) => satMaterial.id === material.get('children').identity.low.toString(),
          );
        });

        const requestBody = {
          deleteSapSatRequestArr: satMaterials.map((material) => {
            const materialProperties = material.get('children').properties;
            return {
              Number: satHeaderNode.properties.etNumber,
              PreqItem: materialProperties.preqItem,
            };
          }),
        };

        const response = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + '/deleteSatRequest',
          requestBody,
          { authorization },
        );

        if (response.statusCode !== 200) {
          throw new HttpException(response, 400);
        }

        const deletedMaterials = response.deletedMaterials.map((material) => {
          return material;
        });

        if (deletedMaterials.length === 0) {
          throw new HttpException({ message: 'Silinecek malzeme bulunamadı', code: 400 }, HttpStatus.BAD_REQUEST);
        }

        const result = [];

        // update sat materials
        for (let deletedMaterial of deletedMaterials) {
          const satMaterial = satMaterials.find((material) => {
            return material.get('children').properties.preqItem === deletedMaterial;
          });

          if (satMaterial) {
            await this.neo4jService.updateByIdAndFilter(
              satMaterial.get('children').identity.low,
              satMaterial.get('children').labels,
              {},
              [],
              {
                status: SatMaterialStatus.IPTAL_EDILDI,
              },
            );
            result.push(satMaterial.get('children'));
          }
        }
        return { message: response.result.EtReturn[0].Message, result };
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

  async updateSatRequest(updateSatRequestDto: UpdateSatRequestDto, header: any) {
    const { authorization, realm } = header;
    try {
      const updatedMaterials = [];
      for (let satMaterial of updateSatRequestDto.updateSatMaterialArr) {
        const childMaterial = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFilters(
          +satMaterial.headerId,
          [Neo4jLabelEnum.SATHEADER],
          { isDeleted: false },
          +satMaterial.materialNodeId,
          [Neo4jLabelEnum.SATMATERIAL],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        if (childMaterial.length > 0) {
          console.log(childMaterial);
          await this.neo4jService.updateByIdAndFilter(
            childMaterial[0].get('children').identity.low,
            childMaterial[0].get('children').labels,
            { isDeleted: false },
            [],
            {
              status: satMaterial.status,
              trId: updateSatRequestDto.trId,
            },
          );

          await this.neo4jService.updateByIdAndFilter(
            +satMaterial.headerId,
            [Neo4jLabelEnum.SATHEADER],
            { isDeleted: false },
            [],
            {
              status: SatStatus.PROCESSED,
            },
          );

          updatedMaterials.push(satMaterial);
        }
      }

      return { updatedMaterials };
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
  async findMaterialsNodesByHeadersId(headerId: string, header: any, neo4jQuery: any) {
    try {
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });
      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      let children = await this.neo4jService.findChildrensByIdAndFilters(
        satHeaderNode.identity.low,
        satHeaderNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SATMATERIAL],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (!children) {
        return { ...satHeaderNode.properties, totalCount: 0, children: [] };
      }
      const totalCount = children.length;
      neo4jQuery.skip = (neo4jQuery.page - 1) * neo4jQuery.limit;
      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = {
        ...satHeaderNode.properties,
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
  async createMaterialForHeaders(headerId: string, createMaterialDto: CreateOrderMaterialDto, header: any) {
    const { authorization, realm } = header;
    try {
      const satHeaderNode = await this.neo4jService.findByIdAndFilters(+headerId, [Neo4jLabelEnum.SATHEADER], {
        isDeleted: false,
      });
      if (!satHeaderNode) {
        throw new HttpException(node_not_foundV2({}), 400);
      }
      if (satHeaderNode.properties['status'] === SatStatus.NEW) {
        let createdMaterials = [];

        const wintegrationTypes = await this.httpService.post(
          this.configService.get('WINTEGRATION_GET_TYPES_URL'),
          {
            typeGetArray: createMaterialDto.createMaterialArr
              .filter((createMaterial) => createMaterial.type !== MaterialTypeEnum.SERVICE)
              .map((createMaterial: any) => ({
                id: createMaterial.materialId,
                superSet: createMaterial.type.charAt(0).toUpperCase() + createMaterial.type.slice(1),
              })),
          },
          { authorization },
        );

        // to follow materials
        let materialIndex = 0;

        for (let index = 0; index < createMaterialDto.createMaterialArr.length; index++) {
          let materialNodeObject = new Material();
          materialNodeObject = assignDtoPropToEntity(materialNodeObject, createMaterialDto.createMaterialArr[index]);

          materialNodeObject['trId'] = createMaterialDto.trId;

          // spare | resource | component check   --  START
          if (
            createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.SPARE ||
            createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.RESOURCE ||
            createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.COMPONENT
          ) {
            if (!wintegrationTypes[materialIndex]) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
            materialNodeObject['name'] = wintegrationTypes[index].properties.type_name;
            materialNodeObject['accountAssignment'] =
              materialNodeObject['accountAssignment'] === '-' ? '' : materialNodeObject['accountAssignment'];

            materialNodeObject['type_code'] = wintegrationTypes[index].properties.type_code;

            materialIndex++;
          }
          // Service
          else if (createMaterialDto.createMaterialArr[index].type === MaterialTypeEnum.SERVICE) {
            materialNodeObject['name'] = 'Service';
          } else {
            throw new HttpException(invalid_request({ id: '2' }), 400);
          }
          // get Count of material nodes for genereate preqItem
          const countMaterial = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
            satHeaderNode.identity.low,
            satHeaderNode.labels,
            {
              isDeleted: false,
            },
            [Neo4jLabelEnum.SATMATERIAL],
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          if (createMaterialDto.createMaterialArr[index].costCenter) {
            const checkCostCenterIsExists = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COSTCENTER], {
              key: createMaterialDto.createMaterialArr[index].costCenter,
              isDeleted: false,
            });
            if (!checkCostCenterIsExists) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
            materialNodeObject['costCenterName'] = checkCostCenterIsExists[0]['_fields'][0].properties.name;
            materialNodeObject['costCenterCode'] = checkCostCenterIsExists[0]['_fields'][0].properties.code;
          }

          if (createMaterialDto.createMaterialArr[index].orderId) {
            const checkOrderIdIsExists = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.DOMESTIC], {
              key: createMaterialDto.createMaterialArr[index].orderId,
              isDeleted: false,
            });
            if (!checkOrderIdIsExists) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
            materialNodeObject['orderIdName'] = checkOrderIdIsExists[0]['_fields'][0].properties.name;
            materialNodeObject['orderIdCode'] = checkOrderIdIsExists[0]['_fields'][0].properties.code;
          }

          if (createMaterialDto.createMaterialArr[index].materialGroup) {
            const checkMaterialGroupIsExists = await this.neo4jService.findByLabelAndFilters(
              [Neo4jLabelEnum.MATERIALGROUP],
              {
                key: createMaterialDto.createMaterialArr[index].materialGroup,
                isDeleted: false,
              },
            );
            if (!checkMaterialGroupIsExists) {
              throw new HttpException(node_not_foundV2({}), 400);
            }
            materialNodeObject['materialGroupName'] = checkMaterialGroupIsExists[0]['_fields'][0].properties.name;
            materialNodeObject['materialGroupCode'] = checkMaterialGroupIsExists[0]['_fields'][0].properties.code;
          }

          materialNodeObject['preqItem'] = generatePreqItemId(countMaterial[0]['_fields'][0].toInt());
          // materialNodeObject['preqItem'] = "00010"

          // create material node
          const materialNode = await this.neo4jService.createNode(materialNodeObject, [Neo4jLabelEnum.SATMATERIAL]);

          // create relation between header and material
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            satHeaderNode.identity.low,
            satHeaderNode.labels,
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

  async createHeader(createHeaderDto: CreateHeadersDto, header) {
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

      createHeaderDto.requesting = user.id;
      createHeaderDto.requesterName = user.username;
      createHeaderDto.status = SatStatus.NEW;

      const satHeaderEntity = new SatHeader();

      const satHeaderObject = assignDtoPropToEntity(satHeaderEntity, createHeaderDto);

      const satRootNode = await this.neo4jService.findByLabelAndFilters(['SatHeaders'], { realm });

      const countHeader = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        satRootNode[0].get('n').identity.low,
        satRootNode[0].get('n').labels,
        {
          isDeleted: false,
        },
        [Neo4jLabelEnum.SATHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      satHeaderObject['documentNo'] = generateHeaderId(countHeader[0].get('count').low.toString(), 'SAPSAT');

      const satHeaderNode = await this.neo4jService.createNode(satHeaderObject, [Neo4jLabelEnum.SATHEADER]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        satRootNode[0].get('n').identity.low,
        satRootNode[0].get('n').labels,
        { isDeleted: false },
        satHeaderNode.identity.low,
        satHeaderNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false, trId: createHeaderDto.trId },
        RelationDirection.RIGHT,
      );
      return satHeaderNode;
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
      const satRootNode = await this.neo4jService.findByLabelAndFilters(['SatHeaders'], { realm });

      if (!satRootNode.length) {
        throw new HttpException({ message: 'kayit bulunamadi', code: 400 }, HttpStatus.BAD_REQUEST);
      }

      neo4jQuery.skip = (neo4jQuery.page - 1) * neo4jQuery.limit;

      let children = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        satRootNode[0].get('n').identity.low,
        satRootNode[0].get('n').labels,
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.SATHEADER],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        neo4jQuery,
      );

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        satRootNode[0].get('n').identity.low,
        satRootNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SATHEADER],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      totalCount = totalCount[0].get('count').low;
      // children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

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
