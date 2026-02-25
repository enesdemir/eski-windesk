import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { Component } from '../entities/component.entity';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicOrderByColumnAdder,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  ComponentDeleteDto,
  ComponentGetDto,
  ComponentGetDtoCode,
  CreateComponentDto,
} from '../dto/create.component.dto';
import {
  UpdateComponentDto,
  UpdateComponentInStructureToNewLocationDto,
  UpdateComponentStructureDto,
} from '../dto/update.component.dto';
import { WrongIdProvided } from 'src/common/bad.request.exception';
import { CustomAssetError } from 'src/common/const/custom.error.enum';
import { wrong_parent_error, node_not_found, has_children_error } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ComponentInterface } from 'src/common/interface/component.interface';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from '../dto/pagination.query';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { otherNodesObjProps } from '@signumtte/sgnm-neo4j/dist/constant/pagination.object.type';
import { componentRelationsForSearch } from '../dto/components.relation.array';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import { CreateKafka, CreateKafkaObject } from 'src/common/const/kafka.object.type';
const axios = require('axios');
const exceljs = require('exceljs');
const moment = require('moment');
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import {
  component_already_exists,
  component_already_exists_object,
  default_error,
  there_are_no_type_or_component_or_type_id_is_wrong,
  there_are_no_type_or_component_or_type_id_is_wrong_object,
} from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { createKafkaTopicArray, updateKafkaTopicArray, virtualProps } from 'src/common/const/virtual.node.properties';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';
import { ImageGetDto } from '../dto/image-update.dto';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { UpdateDesigoComponentProperty } from '../dto/update-desigo-component-property.dto';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
const QRCode = require('qrcode');

const FormData = require('form-data');

@Injectable()
export class ComponentRepository implements ComponentInterface<Component> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly configService: ConfigService,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly neo4jExcelService: Neo4jExcelService,
  ) {}

  //NEO4J REVISED.
  async findNodesWithAdvancedSearchTotalCount(relationsPropsArray: any, header: any): Promise<any> {
    try {
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      let totalCount = await this.neo4jService.findTotalCountsOfMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        relationsPropsArray,
      );
      totalCount = totalCount[0].get('count').low;

      const finalResponse = { totalCount };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //NEO4J REVISED.
  async findNodesWithOrderByAdvancedSearch(
    relationsPropsArray: any,
    searchedStringTotalCount: any,
    neo4jQuery: any,
    header: any,
  ) {
    try {
      const { realm, language } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.neo4jService.findMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        relationsPropsArray,
        paginationParam,
      );
      children = children.map((item) => {
        item.get('n').properties['id'] = item.get('n').identity.low;
        return item.get('n').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //NEO4J REVISED
  async getComponentRelationArray(header: any) {
    try {
      const relations_right = await this.neo4jService.getNodeRelationsArray(
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationDirection.RIGHT,
      );
      let filteredRelations = [];
      relations_right[0].get('relationships').forEach((item) => {
        if (item['relationName'] !== RelationName.HAS_VIRTUAL_RELATION) {
          let obj = {};
          if (item['node']['target'].includes('Virtual')) {
            item['node']['target'].forEach((label) => {
              if (label !== 'Virtual') {
                obj['type'] = label;
              }
            });
          } else {
            obj['type'] = item['node']['target'][0];
          }
          obj['relationName'] = item['relationName'];
          obj['labels'] = item['node']['target'];
          obj['filters'] = { isDeleted: false };

          filteredRelations.push(obj);
        }
      });

      const relations_left = await this.neo4jService.getNodeRelationsArray(
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        RelationDirection.LEFT,
      );

      relations_left[0].get('relationships').forEach((item) => {
        if (item['relationName'] !== RelationName.HAS_VIRTUAL_RELATION) {
          let obj = {};
          obj['type'] = item['node']['source'][0];
          obj['relationName'] = item['relationName'];
          obj['labels'] = item['node']['source'];
          obj['filters'] = { isDeleted: false };

          filteredRelations.push(obj);
        }
      });

      return filteredRelations;
      //return relations[0].get('relationships');
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  //NEO4J REVISED
  // image tamam
  async findOneNodeByKey(key: string, header: any) {
    try {
      const { realm, language, authorization } = header;
      const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], { key });
      if (!nodes.length) {
        throw new AssetNotFoundException(key);
      }

      // const createdByNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.COMPONENT],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.CREATED_BY,
      // );

      const createdByNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        '',
      );

      if (createdByNode.length > 0) {
        nodes[0].get('n').properties['createdBy'] = createdByNode[0].get('children').properties.referenceKey;
      }

      // const spaceNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.COMPONENT],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.LOCATED_IN,
      // );
      const spaceNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        '',
      );

      if (spaceNode.length > 0) {
        nodes[0].get('n').properties['space'] = spaceNode[0].get('children').properties.referenceKey;
        4;
      }
      // const warrantyGuaranorLaborNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.COMPONENT],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.WARRANTY_GUARANTOR_LABOR,
      // );
      const warrantyGuaranorLaborNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_LABOR,
        { isDeleted: false },
        '',
      );

      if (warrantyGuaranorLaborNode.length > 0) {
        nodes[0].get('n').properties['warrantyGuarantorLabor'] =
          warrantyGuaranorLaborNode[0].get('children').properties.referenceKey;
      }
      // const warrantyGuaranorPartsNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.COMPONENT],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false },
      //   RelationName.WARRANTY_GUARANTOR_PARTS,
      // );
      const warrantyGuaranorPartsNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_PARTS,
        { isDeleted: false },
        '',
      );

      if (warrantyGuaranorPartsNode.length > 0) {
        nodes[0].get('n').properties['warrantyGuarantorParts'] =
          warrantyGuaranorPartsNode[0].get('children').properties.referenceKey;
      }

      // const warrantyDurationUnitNode = await this.neo4jService.findChildrenNodesByLabelsAndRelationName(
      //   [Neo4jLabelEnum.COMPONENT],
      //   { key: nodes[0].get('n').properties.key },
      //   [],
      //   { isDeleted: false, language: language },
      //   RelationName.WARRANTY_DURATION_UNIT_BY,
      // );

      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        '',
      );
      if (warrantyDurationUnitNode.length > 0) {
        nodes[0].get('n').properties['warrantyDurationUnit'] =
          warrantyDurationUnitNode[0].get('children').properties.code;
      }

      const typeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { key: nodes[0].get('n').properties.key, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (typeNode.length > 0) {
        nodes[0].get('n').properties['type'] = typeNode[0].get('parent').properties.key;
      }

      const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
        typeNode[0].get('parent').identity.low,
        typeNode[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, main: true },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      const images = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('n').identity.low,
        nodes[0].get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (areDocumentsExistInParent.length > 0 && images.length == 0) {
        nodes[0].get('n')['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      } else {
        nodes[0].get('n')['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      return nodes[0]['_fields'][0];
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  // image tamam
  async findOneNodeById(id: string, header: any) {
    //! here
    try {
      const { realm, language, authorization } = header;
      // const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], { key });
      const nodes = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
      );
      if (!nodes) {
        throw new AssetNotFoundException(id);
      }

      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );

      if (createdByNode.length > 0) {
        nodes.properties['createdBy'] = createdByNode[0].get('children').properties.referenceId;
      }

      const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );

      if (spaceNode.length > 0) {
        nodes.properties['structure'] = {
          identifier: spaceNode[0].get('children').properties.referenceId,
          label: spaceNode[0].get('children').properties.referenceLabel,
          code: spaceNode[0].get('children').properties?.code,
        };

        nodes.properties['structureName'] = spaceNode[0].get('children').properties.name;
      }

      const warrantyGuaranorLaborNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_LABOR,
        { isDeleted: false },
        1,
      );

      if (warrantyGuaranorLaborNode.length > 0) {
        nodes.properties['warrantyGuarantorLabor'] =
          warrantyGuaranorLaborNode[0].get('children').properties.referenceId;
      }

      const warrantyGuaranorPartsNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_PARTS,
        { isDeleted: false },
        1,
      );

      if (warrantyGuaranorPartsNode.length > 0) {
        nodes.properties['warrantyGuarantorParts'] =
          warrantyGuaranorPartsNode[0].get('children').properties.referenceId;
      }

      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['DurationUnit'],
        { isDeleted: false },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (warrantyDurationUnitNode.length > 0) {
        nodes.properties['warrantyDurationUnit'] = warrantyDurationUnitNode[0].get('children').properties.code;
      }

      const typeNode = await this.neo4jService.getParentByIdAndFilters(
        nodes.identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (typeNode.length > 0) {
        nodes.properties['type'] = typeNode.get('parent').identity.low;
      }

      const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
        typeNode.get('parent').identity.low,
        typeNode.get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, main: true },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      const images = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (areDocumentsExistInParent.length > 0 && images.length == 0) {
        nodes['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      } else {
        nodes['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      // documents
      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        nodes.identity.low,
        nodes.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        nodes['properties']['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      } else {
        nodes['properties']['documents'] = [];
      }

      return nodes;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  // image tamam
  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    try {
      const { authorization } = header;
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let compChildren;
      if (neo4jQuery?.filterParam) {
        const type = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          contactNode[0].get('n').identity.low,
          contactNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
          neo4jQuery?.filterParam,
        );
        if (type?.length > 0) {
          compChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            type[0].get('children').identity.low,
            type[0].get('children').labels,
            { isDeleted: false },
            [''],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            [''],
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
            neo4jQuery,
          );
        } else {
          compChildren = [];
        }
      } else {
        compChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
          contactNode[0].get('n').identity.low,
          contactNode[0].get('n').labels,
          { isDeleted: false },
          [''],
          [Neo4jLabelEnum.COMPONENT],
          { isDeleted: false },
          [''],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          neo4jQuery,
        );
      }

      console.log(compChildren[0]);

      const children = await Promise.all(
        compChildren.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;
          // put integration sap code
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.COMPONENT],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_COMPONENT_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }

          /////////////////////////////////////////
          const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            1,
          );

          await Promise.all(
            virtualNodes.map(async (virtualChildren) => {
              const virtualChild = virtualChildren.get('children');
              if (virtualChild.labels.includes('FacilityStructure')) {
                let url = virtualChild.properties.url;
                let space;
                if (virtualChild.properties.urlType === 'POST') {
                  space = await this.httpService.post(
                    url,
                    {
                      identifier: virtualChild.properties.referenceId.toString(),
                      label: virtualChild.properties.referenceLabel,
                    },
                    { authorization },
                  );
                } else {
                  space = await this.httpService.get(url, { authorization });
                }
                if (space && (space.length > 0 || space.id)){ 
                  item.get('children').properties['structure'] = space;
                  item.get('children').properties['structure']['properties']['name'] =
                    space.properties.architecturalCode + ' / ' + space.properties.name;

                  item.get('children').properties['structureName'] =
                    space.properties.architecturalCode + ' / ' + space.properties.name;
                } 
              } else {
                const virtualPropertyField = virtualChild.properties.virtualPropertyField;
                const type = virtualChild.properties.type;
                item.get('children').properties[type] = virtualChild.properties[virtualPropertyField];
              }
            }),
          );

          const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['DurationUnit'],
            { isDeleted: false },
            RelationName.WARRANTY_DURATION_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (warrantyDurationUnitNode.length > 0) {
            item.get('children').properties['warrantyDurationUnit'] =
              warrantyDurationUnitNode[0].get('children').properties.name;
          }

          const typeNode = await this.neo4jService.getParentByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          if (typeNode.length > 0) {
            item.get('children').properties['type'] = typeNode.get('parent').properties.name;
          }

          const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('parent').identity.low,
            typeNode.get('parent').labels,
            { isDeleted: false },
            [],
            { isDeleted: false, main: true },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          const images = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (areDocumentsExistInParent.length > 0 && images.length == 0) {
            item.get('children')['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children')['properties']['images'] = images.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          }

          /////////////////////////////////////////
          return item.get('children').properties;
        }),
      );
      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }

  async getComponentByKey(key: string, header: any) {
    try {
      const { realm, language, authorization } = header;
      const nodes = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
        key: key,
        isDeleted: false,
      });
      console.log('-----> ', nodes);
      if (!nodes.length) {
        throw new AssetNotFoundException(key);
      }

      nodes[0].get('n').properties['id'] = nodes[0].get('n').identity.low;
      return nodes[0]['_fields'][0];
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //NEO4J REVISED
  async findOneByRealmTotalCount(header) {
    try {
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      // let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
      //   contactNode[0].get('n').identity.low,
      //   {},
      //   [Neo4jLabelEnum.COMPONENT],
      //   { isDeleted: false },
      //   'PARENT_OF',
      // );
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        contactNode[0].get('n').identity.low,
        [contactNode[0].get('n').labels[0]],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {}
  }

  // image tamam
  async findWithSearchString(header, neo4jQuery, searchString) {
    try {
      const { realm, authorization } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let children = await this.searchStringRepository.searchByString(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
      );
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;
          // put integration sap code to type node
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.COMPONENT],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_COMPONENT_OF,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }

          const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.LOCATED_IN,
            { isDeleted: false },
            1,
          );

          if (spaceNode.length > 0) {
            let spaceVirtual = await this.httpService.post(
              spaceNode[0].get('children').properties.url,
              {
                identifier: spaceNode[0].get('children').properties.referenceId.toString(),
                label: spaceNode[0].get('children').properties.referenceLabel,
              },
              { authorization },
            );

            item.get('children').properties['structure'] = spaceVirtual;
            item.get('children').properties['structure']['properties']['name'] =
              item.get('children').properties['structure']['properties']['architecturalCode'] +
              ' / ' +
              item.get('children').properties['structure']['properties']['name'];
            //item.get('children').properties['structureName'] = item.get('children').properties['structure']['properties']['code'] + ' / ' + item.get('children').properties['structure']['properties']['name'];
          }

          const warrantyGuaranorLaborNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_LABOR,
            { isDeleted: false },
            1,
          );

          if (warrantyGuaranorLaborNode.length > 0) {
            item.get('children').properties['warrantyGuarantorLabor'] =
              warrantyGuaranorLaborNode[0].get('children').properties.referenceId;
          }

          const warrantyGuaranorPartsNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_PARTS,
            { isDeleted: false },
            1,
          );

          if (warrantyGuaranorPartsNode.length > 0) {
            item.get('children').properties['warrantyGuarantorParts'] =
              warrantyGuaranorPartsNode[0].get('children').properties.referenceId;
          }

          const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['DurationUnit'],
            { isDeleted: false },
            RelationName.WARRANTY_DURATION_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (warrantyDurationUnitNode.length > 0) {
            item.get('children').properties['warrantyDurationUnit'] =
              warrantyDurationUnitNode[0].get('children').properties.code;
          }

          const typeNode = await this.neo4jService.getParentByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          if (typeNode.length > 0) {
            item.get('children').properties['type'] = typeNode.get('parent').identity.low;
          }

          const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('parent').identity.low,
            typeNode.get('parent').labels,
            { isDeleted: false },
            [],
            { isDeleted: false, main: true },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          const images = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (areDocumentsExistInParent.length > 0 && images.length == 0) {
            item.get('children')['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children')['properties']['images'] = images.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }

  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
  }

  // image tamam
  async findWithSearchStringByColumn(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm, authorization } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      if (searchColumn === 'sap_code') {
        const { records: matchNodes } = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*1..]->(n{isDeleted:false,externalNode:true}) match(n:Component)-[:WD_COMPONENT_OF]-(m:Virtual:Component{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m skip ${
            neo4jQuery.skip * 2
          } limit ${neo4jQuery.limit * 2}`,
        );
        const addedSpareIds = [];
        const children = matchNodes
          .map((item) => {
            if (addedSpareIds.includes(item.get('n').identity.low)) {
              return null;
            }
            item.get('n').properties['id'] = item.get('n').identity.low;
            addedSpareIds.push(item.get('n').identity.low);
            item.get('n').properties['sap_code'] = item.get('m').properties.name;
            return item.get('n').properties;
          })
          .filter((item) => item !== null);

        const finalResponse = { ...contactNode[0].get('n').properties, children };

        return finalResponse;
      }

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = await Promise.all(
        matchedNodes.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.LOCATED_IN,
            { isDeleted: false },
            1,
          );

          if (spaceNode.length > 0) {
            let spaceVirtual = await this.httpService.post(
              spaceNode[0].get('children').properties.url,
              {
                identifier: spaceNode[0].get('children').properties.referenceId.toString(),
                label: spaceNode[0].get('children').properties.referenceLabel,
              },
              { authorization },
            );

            item.get('children').properties['structure'] = spaceVirtual;
            item.get('children').properties['structure']['properties']['name'] =
              item.get('children').properties['structure']['properties']['architecturalCode'] +
              ' / ' +
              item.get('children').properties['structure']['properties']['name'];
            //item.get('children').properties['structureName'] = item.get('children').properties['structure']['properties']['architecturalCode'] + ' / ' + item.get('children').properties['structure']['properties']['name'];
          }

          const warrantyGuaranorLaborNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_LABOR,
            { isDeleted: false },
            1,
          );

          if (warrantyGuaranorLaborNode.length > 0) {
            item.get('children').properties['warrantyGuarantorLabor'] =
              warrantyGuaranorLaborNode[0].get('children').properties.referenceId;
          }

          const warrantyGuaranorPartsNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_PARTS,
            { isDeleted: false },
            1,
          );

          if (warrantyGuaranorPartsNode.length > 0) {
            item.get('children').properties['warrantyGuarantorParts'] =
              warrantyGuaranorPartsNode[0].get('children').properties.referenceId;
          }

          const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            ['DurationUnit'],
            { isDeleted: false },
            RelationName.WARRANTY_DURATION_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (warrantyDurationUnitNode.length > 0) {
            item.get('children').properties['warrantyDurationUnit'] =
              warrantyDurationUnitNode[0].get('children').properties.code;
          }

          const typeNode = await this.neo4jService.getParentByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          if (typeNode.length > 0) {
            item.get('children').properties['type'] = typeNode.get('parent').identity.low;
          }

          const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('parent').identity.low,
            typeNode.get('parent').labels,
            { isDeleted: false },
            [],
            { isDeleted: false, main: true },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          const images = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (areDocumentsExistInParent.length > 0 && images.length == 0) {
            item.get('children')['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children')['properties']['images'] = images.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          }

          // documents
          const documents = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            1,
          );

          if (documents && documents.length) {
            item.get('children')['properties']['documents'] = documents.map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
          } else {
            item.get('children')['properties']['documents'] = [];
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      console.log(error);
    }
  }
  async findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      if (searchColumn === 'sap_code') {
        const wintegrationTypeVirtualNodeS = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF*1..]->(n{isDeleted:false,externalNode:true}) match(n:Component)-[:WD_COMPONENT_OF]-(m:Virtual:Component{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return n,m`,
        );

        return { totalCount: wintegrationTypeVirtualNodeS.records.length };
      }

      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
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
    } catch (error) {}
  }
  async findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        paginationParam,
        searchString,
      );

      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }

  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!contactNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        contactNode[0].get('n').identity.low,
        contactNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        paginationParam,
        searchColumn,
        searchString,
        searchType,
      );
      let children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });
      let orderByColumn: string[] = [];
      if (!Array.isArray(neo4jQuery.orderByColumn)) {
        orderByColumn = [neo4jQuery.orderByColumn];
      } else {
        orderByColumn = neo4jQuery.orderByColumn;
      }

      children = children.sort(fieldSorter(orderByColumn, neo4jQuery.orderBy, language));

      children = children.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);

      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }
  //NEO4J REVISED
  async create(createComponentDto: CreateComponentDto, header, files?: any) {
    try {
      const { realm, authorization } = header;
      if (createComponentDto.isDesigoComponent) {
        // Check if tagNumber is empty
        if (!createComponentDto.tagNumber || createComponentDto.tagNumber.trim() === '') {
          throw new HttpException('Tag number is required for Desigo components', 400);
        }
      }

      if (createComponentDto.tagNumber && createComponentDto.tagNumber.trim() !== '') {
        const existingComponent = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
          tagNumber: createComponentDto.tagNumber,
          isDeleted: false,
        });
        if (existingComponent.length > 0) {
          throw new HttpException('Tag number already exists', 400);
        }
      }

      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!typesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const typeNode = await this.neo4jService.findByIdAndFilters(
        +createComponentDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
      );

      if (!typeNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      if (!createComponentDto.name || createComponentDto.name.trim() === '' || createComponentDto.name === '') {
        createComponentDto.name = typeNode.properties.name;
      }

      const component = new Component();
      const componentFinalObject = assignDtoPropToEntity(component, createComponentDto);

      let structure = componentFinalObject['structure'];
      let type = componentFinalObject['type'];

      delete componentFinalObject['structure'];

      delete componentFinalObject['structureType'];
      delete componentFinalObject['createdBy'];
      delete componentFinalObject['warrantyGuarantorParts'];
      delete componentFinalObject['warrantyGuarantorLabor'];
      const warrantyDurationUnit = componentFinalObject['warrantyDurationUnit'];
      delete componentFinalObject['warrantyDurationUnit'];

      delete componentFinalObject['images'];
      delete componentFinalObject['documents'];

      //upload files ------ start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        let imagesFormdata = new FormData();
        let documentsFormdata = new FormData();

        for (let file of files) {
          if (file.fieldname == 'documents') {
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
          } else if (file.fieldname == 'images') {
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
          }
        }

        // images
        imagesFormdata.append('realmName', realm.toLowerCase());
        imagesFormdata.append('folderName', componentFinalObject['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createComponentDto['images'][i]['main'];
          imageObject['componentKey'] = componentFinalObject['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', componentFinalObject['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = createComponentDto['documents'][i]['type'];
          documentObject['componentKey'] = componentFinalObject['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      const componentNode = await this.neo4jService.createNode(componentFinalObject, [Neo4jLabelEnum.COMPONENT]);
      const uniqName = componentNode.properties.name + '-' + componentNode.identity.low;

      await this.neo4jService.updateByIdAndFilter(
        componentNode.identity.low,
        componentNode.labels,
        { isDeleted: false },
        [],
        {
          id: componentNode.identity.low,
          name: uniqName,
        },
      );

      componentNode['properties']['id'] = componentNode['identity'].low;
      componentNode['properties']['name'] = uniqName;
      // const componentUrl = `${process.env.COMPONENT_URL}/${componentNode.properties.key}`;
      const componentUrl = `${process.env.COMPONENT_URL}/${componentNode.identity.low}`;
      const result = {
        id: componentNode['identity'].low,
        labels: componentNode['labels'],
        properties: componentNode['properties'],
      };
      // await this.neo4jService.addParentRelationByIdAndFilters(
      //   componentNode.identity.low,
      //   {},
      //   typeNode[0].get('children').identity.low,
      //   {},
      // );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode.identity.low,
        typeNode.labels,
        { isDeleted: false },
        componentNode.identity.low,
        [componentNode.labels[0]],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const finalObjectArray = avaiableCreateVirtualPropsGetter(
        createComponentDto,
        createKafkaTopicArray,
        virtualProps,
      );

      // for (let index = 0; index < finalObjectArray.length; index++) {
      //   let url = await this.configService.get(finalObjectArray[index].url);
      //   if (finalObjectArray[index].urlType == 'GET') {
      //     url = url + '/' + finalObjectArray[index].referenceId;
      //     await this.httpService.get(url, { authorization });
      //   } else {
      //     await this.httpService.post(
      //       url,
      //       {
      //         identifier: finalObjectArray[index].referenceId.toString(),
      //         label: finalObjectArray[index].referenceLabel,
      //       },
      //       { authorization },
      //     );
      //   }
      // }
      await this.virtualNodeHandler.createVirtualNode(
        { id: componentNode.identity.low.toString(), label: componentNode.labels, trId: createComponentDto.trId },
        componentUrl,
        finalObjectArray,
        header,
      );

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            image.identity.low,
            image.labels,
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        // documents
        for (let document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            componentNode.identity.low,
            componentNode.labels,
            { isDeleted: false },
            document.identity.low,
            document.labels,
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }

      /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, warrantyDurationUnit);
      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(newWarrantyDurationUnits);
      relationArr.push(RelationName.WARRANTY_DURATION_UNIT_BY);
      _root_idArr.push({ identifier: componentNode.identity.low, label: componentNode.labels });
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);

      const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        componentNode.identity.low,
        [componentNode.labels[0]],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );
      let constSpace;
      if (spaceVirtualNode['length'] > 0) {
        const url = spaceVirtualNode[0].get('children').properties.url;

        if (spaceVirtualNode[0].get('children').properties.urlType == 'POST') {
          constSpace = await this.httpService.post(
            url,
            {
              identifier: spaceVirtualNode[0].get('children').properties.referenceId,
              label: spaceVirtualNode[0].get('children').properties.referenceLabel,
            },
            { authorization },
          );
        } else {
          constSpace = await this.httpService.get(url, { authorization });
        }

        result.properties['spaceName'] = constSpace.properties.name;

        if (constSpace.properties) {
          await this.neo4jService.updateByIdAndFilter(
            componentNode.identity.low,
            [componentNode.labels[0]],
            { isDeleted: false },
            [],
            {
              id: componentNode['identity'].low,
              spaceName: constSpace.properties.name,
            },
          );
          result.properties['spaceName'] = constSpace.properties.name;
        }
      }

      // let qrCodeV2 =  await this.qrCodeV2({id:result.id,labels:result.labels});
      let qrCodeV2 = await this.qrCodeV2({
        assetIdentifier: result?.properties['assetIdentifier'],
        tagNumber: result?.properties['tagNumber'],
      });

      await this.neo4jService.updateByIdAndFilter(
        componentNode.identity.low,
        componentNode.labels,
        { isDeleted: false },
        [],
        {
          barCode: qrCodeV2.split('image/png;base64,')[1],
        },
      );

      if (createComponentDto.isDesigoComponent) {
        // get created component with uid by id
        const componentNodeWithUid = await this.neo4jService.findByIdAndFilters(
          componentNode.identity.low,
          componentNode.labels,
          { isDeleted: false },
          [],
        );

        const kafkaData = {
          components: [
            {
              locationId: createComponentDto.structure?.code,
              componentId: componentNodeWithUid.properties.tagNumber,
              componentDescription: componentNodeWithUid.properties.name,
            },
          ],
          trId: componentNodeWithUid.properties.trId,
        };
        // desigo - send kafka topic
        // await this.kafkaService.producerSendMessage('desigo_component_insert_update', JSON.stringify(kafkaData));
        await this.httpService.post(
          this.configService.get('DESIGO_URL') + 'desigo_component_insert_update',
          kafkaData,
          {},
        );
      }

      return result;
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
          throw new HttpException(error.response.message, error.status);
        }
      } else {
        if (error.status == 400) {
          throw new HttpException(error, error.status);
        } else throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async update(_id: string, updateComponentDto: any, header, files) {
    try {
      const { realm, authorization } = header;

      // const node = await this.neo4jService.getParentByIdAndFilters(
      //   +_id,
      //   [Neo4jLabelEnum.COMPONENT],
      //   { isDeleted: false, isActive: true },
      //   [Neo4jLabelEnum.TYPES],
      //   { realm, isDeleted: false },
      //   RelationName.PARENT_OF,
      //   { isDeleted: false },
      //   '',
      // );
      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (updateComponentDto.tagNumber && updateComponentDto.tagNumber.trim() !== '') {
        // check tagnumber is exist
        const oldTagNumber = node.get('children').properties.tagNumber;
        const newTagNumber = updateComponentDto.tagNumber;
        if (oldTagNumber != newTagNumber) {
          // check new tagnumber is exist
          const existingComponent = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
            tagNumber: newTagNumber,
            isDeleted: false,
          });
          if (existingComponent.length > 0) {
            throw new HttpException('Tag number already exists', 400);
          }
        }
      }

      const oldSpaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual', 'FacilityStructure'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );

      const oldStructure = oldSpaceVirtualNode.length > 0 ? oldSpaceVirtualNode[0].get('children').properties : null;

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      if (updateComponentDto['parentId'] && updateComponentDto['parentId'] != node['_fields'][0].identity.low) {
        await this.neo4jService.deleteRelationByIdAndRelationNameWithFilters(
          node['_fields'][0].identity.low,
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          node['_fields'][1].identity.low,
          node['_fields'][1].labels,
          { isDeleted: false },
          RelationName.PARENT_OF,
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +updateComponentDto['parentId'],
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          node['_fields'][1].identity.low,
          node['_fields'][1].labels,
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
        );

        await this.kafkaService.producerSendMessage(
          'changedTypeOfComponent',
          JSON.stringify({
            targetTypeId: updateComponentDto['parentId'],
            id: node['_fields'][1].identity.low,
            label: node['_fields'][1].labels,
          }),
        );
      }

      /////////////////////////////////// update classified_by  relation, if duration unit changed //////////////////////////////////////////////////////
      const warrantyDurationUnit = updateComponentDto['warrantyDurationUnit'];
      delete updateComponentDto['warrantyDurationUnit'];
      const oldWarrantyDurationUnits = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.WARRANTY_DURATION_UNIT_BY,
      );
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, warrantyDurationUnit);
      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      categoriesArr.push(oldWarrantyDurationUnits);
      newCategoriesArr.push(newWarrantyDurationUnits);
      relationArr.push(RelationName.WARRANTY_DURATION_UNIT_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels });

      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      // const componentUrl = `${process.env.COMPONENT_URL}/${node.get('children').properties.key}`;
      const componentUrl = `${process.env.COMPONENT_URL}/${node.get('children').identity.low}`;
      const finalObjectArray = await avaiableUpdateVirtualPropsGetter(
        updateComponentDto,
        updateKafkaTopicArray,
        virtualProps,
      );

      // for (let index = 0; index < finalObjectArray.length; index++) {
      //   let url = await this.configService.get(finalObjectArray[index].url);
      //   if (finalObjectArray[index].urlType == 'GET') {
      //     url = url + '/' + finalObjectArray[index].referenceId;
      //     await this.httpService.get(url, { authorization });
      //   } else {
      //     await this.httpService.post(
      //       url,
      //       {
      //         identifier: finalObjectArray[index].referenceId.toString(),
      //         label: finalObjectArray[index].referenceLabel,
      //       },
      //       { authorization },
      //     );
      //   }
      // }

      if (!updateComponentDto.name || updateComponentDto.name.trim() === '' || updateComponentDto.name === '') {
        delete updateComponentDto['name'];
      }

      await this.virtualNodeHandler.updateVirtualNode(
        { id: _id, label: [Neo4jLabelEnum.COMPONENT], trId: updateComponentDto.trId },
        componentUrl,
        finalObjectArray,
        header,
      );

      //EXCEL İLE YÜKLEME DÜZELTİLİNCE SİLİNECEK!!!!!!!!!!!!!!!

      const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual', 'FacilityStructure'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );

      const structureDto = updateComponentDto['structure'];

      if (spaceVirtualNode['length'] > 0) {
        // const url = spaceVirtualNode[0].get('children').properties.url;
        // const constSpace = await this.httpService
        //   .post(
        //     //! HATA
        //     url,
        //     {
        //       identifier: spaceVirtualNode[0].get('children').properties.referenceId.toString(),
        //       label: spaceVirtualNode[0].get('children').properties.referenceLabel,
        //     },
        //     { authorization },
        //   )
        //   .then((res) => {
        //     console.log('res', res);
        //   })
        //   .catch((err) => {
        //     console.log('err', err);
        //   });
        // if (constSpace.properties) {
        //   updateComponentDto['spaceName'] = constSpace.properties.name;
        // }
      }

      delete updateComponentDto['structure'];
      delete updateComponentDto['structureType'];
      delete updateComponentDto['createdBy'];
      delete updateComponentDto['warrantyGuarantorParts'];
      delete updateComponentDto['warrantyGuarantorLabor'];

      // delete or update files
      // delete
      if (updateComponentDto['deleteFiles'] && updateComponentDto['deleteFiles'].length > 0) {
        for (let deleteFile of updateComponentDto['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      let oldImages = updateComponentDto['images']
        ? updateComponentDto['images'].filter((item) => {
            let i = 0;
            updateComponentDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      let oldDocuments = updateComponentDto['documents']
        ? updateComponentDto['documents'].filter((item) => {
            let i = 0;
            updateComponentDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      for (let oldImage of oldImages) {
        await this.neo4jService.updateByIdAndFilter(oldImage.id, oldImage.labels, { isDeleted: false }, [], {
          main: oldImage.main,
        });
      }

      for (let oldDocument of oldDocuments) {
        await this.neo4jService.updateByIdAndFilter(oldDocument.id, oldDocument.labels, { isDeleted: false }, [], {
          type: oldDocument.type,
        });
      }

      //upload files ------ start
      let images = [];
      let documents = [];

      if (files && files.length > 0) {
        let imagesFormdata = new FormData();
        let documentsFormdata = new FormData();

        for (let file of files) {
          if (file.fieldname == 'documents') {
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
          } else if (file.fieldname == 'images') {
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
          }
        }

        // images
        imagesFormdata.append('realmName', realm.toLowerCase());
        imagesFormdata.append('folderName', node.get('children').properties['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          let imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = updateComponentDto['newImages'][i]['main'];
          imageObject['componentKey'] = node.get('children').properties['key'];
          let createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', node.get('children').properties['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          let documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = updateComponentDto['newDocuments'][i]['type'];
          documentObject['componentKey'] = node.get('children').properties['key'];
          let createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      delete updateComponentDto['images'];
      delete updateComponentDto['documents'];
      delete updateComponentDto['newImages'];
      delete updateComponentDto['newDocuments'];
      delete updateComponentDto['deleteFiles'];

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        updateComponentDto,
      );
      if (!updatedNode) {
        throw new FacilityStructureNotFountException(_id);
      }

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (let image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            updatedNode.identity.low,
            updatedNode.labels,
            { isDeleted: false },
            image.identity.low,
            image.labels,
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }

        // documents
        for (let document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            updatedNode.identity.low,
            updatedNode.labels,
            { isDeleted: false },
            document.identity.low,
            document.labels,
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        }
      }
      // let {barCode,...rest} =updatedNode.properties

      // let qrCodeV2 = await this.qrCodeV2({id:updatedNode.identity.low,labels:updatedNode.labels})
      let qrCodeV2 = await this.qrCodeV2({
        assetIdentifier: updatedNode?.properties['assetIdentifier'],
        tagNumber: updatedNode?.properties['tagNumber'],
      });

      let newUpdate = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        { barCode: qrCodeV2.split('image/png;base64,')[1] },
      );

      // desigo - send kafka topc -- update structure
      if (
        (node.get('children').properties.isDesigoComponent && structureDto?.code !== oldStructure['code']) ||
        node.get('children').properties.tagNumber !== updatedNode.properties['tagNumber']
      ) {
        const kafkaData = {
          from: node.get('children').properties.tagNumber,
          to: {
            locationId: structureDto?.code,
            componentId: updatedNode.properties['tagNumber'],
            componentDescription: updatedNode.properties['name'],
          },
          trId: 'tr_' + generateUuid(),
        };
        await this.httpService.post(
          this.configService.get('DESIGO_URL') + 'desigo_component_move_change',
          kafkaData,
          {},
        );
        // await this.kafkaService.producerSendMessage('desigo_component_move_change', JSON.stringify(kafkaData));
      } else if (
        node.get('children').properties.isDesigoComponent &&
        node.get('children').properties['name'] !== updatedNode.properties['name']
      ) {
        // desigo - send kafka topic -- update description
        const kafkaData = {
          components: [
            {
              locationId: structureDto?.code,
              componentId: updatedNode.properties['tagNumber'],
              componentDescription: updatedNode.properties['name'],
            },
          ],
          trId: 'tr_' + generateUuid(),
        };

        await this.httpService.post(
          this.configService.get('DESIGO_URL') + 'desigo_component_insert_update',
          kafkaData,
          {},
        );
        // await this.kafkaService.producerSendMessage('desigo_component_insert_update', JSON.stringify(kafkaData));
      }

      return newUpdate;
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
          throw new HttpException(error.response.message, error.status);
        }
      } else {
        if (error.status == 400) {
          throw new HttpException(error, error.status);
        } else throw new HttpException(error, 500);
      }
    }
  }
  //NEO4J REVISED
  async delete(_id: string, header) {
    try {
      const typeNode = await this.neo4jService.findByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
      );

      let deletedNode;

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (hasChildrenArray.length === 0) {
        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          [Neo4jLabelEnum.COMPONENT],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false },
          1,
        );

        virtualNode.forEach(async (item) => {
          await this.neo4jService.updateByIdAndFilter(
            +item.get('children').identity.low,
            item.get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });
        //delete virtual nodes in target database
        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: typeNode.identity.low }),
        );

        //delete warrantyunit relations in this database
        const categoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];
        const oldWarrantyDurationUnits = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.WARRANTY_DURATION_UNIT_BY,
        );
        categoriesArr.push(oldWarrantyDurationUnits);
        relationArr.push(RelationName.CLASSIFIED_BY);
        _root_idArr.push({ identifier: typeNode.identity.low, label: typeNode.labels });

        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);

        await this.neo4jService.updateByIdAndFilter(+_id, [Neo4jLabelEnum.COMPONENT], { isDeleted: false }, [], {
          isDeleted: true,
          isActive: false,
        });
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      if (typeNode.properties.isDesigoComponent) {
        // desigo - send kafka topic
        const kafkaData = {
          components: [typeNode.properties['tagNumber']],
          trId: 'tr_' + generateUuid(),
        };
        await this.httpService.post(this.configService.get('DESIGO_URL') + 'desigo_component_delete', kafkaData, {});
        // await this.kafkaService.producerSendMessage('desigo_component_delete', JSON.stringify(kafkaData));
      }

      return typeNode;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  ///////////////7

  async findMainNodesRelationsWithFilters(
    rootLabels: string[],
    rootFilters: object,
    mainNodeLabels: string[],
    mainNodeFilters: object,
    otherNodesProps: otherNodesObjProps[],
    queryObject: queryObjectType,
    databaseOrTransaction?,
  ) {
    try {
      let cypher =
        `MATCH(m` +
        dynamicLabelAdder(rootLabels) +
        dynamicFilterPropertiesAdder(rootFilters) +
        ` MATCH (n` +
        dynamicLabelAdder(mainNodeLabels) +
        dynamicFilterPropertiesAdderAndAddParameterKey(mainNodeFilters, FilterPropertiesType.NODE, 'n') +
        'match(n)<-[*]-(m)';
      const cyperNodeNameArr = ['n'];
      let parameters = { ...mainNodeFilters, ...queryObject };
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;
      otherNodesProps.forEach((nodes, index) => {
        if (nodes.labels.includes('Virtual')) {
          nodes.filters['referenceId'] = nodes.filters['id'];
          delete nodes.filters['id'];
        }
        const cyperNodeName = 'n' + index;
        cypher =
          cypher +
          ` match (${cyperNodeName}` +
          dynamicLabelAdder(nodes.labels) +
          dynamicFilterPropertiesAdderAndAddParameterKey(nodes.filters, FilterPropertiesType.NODE, cyperNodeName) +
          ` match (n)-[:${nodes.relationName}]-(${cyperNodeName})`;
        const children_filters = changeObjectKeyName(nodes.filters, cyperNodeName);
        parameters = { ...parameters, ...children_filters };
        cyperNodeNameArr.push(cyperNodeName);
        if (otherNodesProps.length - 1 === index) {
          cypher = cypher + ' return ';
          cyperNodeNameArr.forEach((name, index) => {
            if (cyperNodeNameArr.length - 1 !== index) {
              cypher = cypher + name + ',';
            } else {
              cypher = cypher + name;
            }
          });
          if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
            cypher =
              cypher +
              dynamicOrderByColumnAdder('n', queryObject.orderByColumn) +
              ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
          } else {
            cypher = cypher + ` SKIP $skip LIMIT $limit `;
          }
        }
      });
      const main_node_filters = changeObjectKeyName(mainNodeFilters, 'n');

      parameters = { ...parameters, ...main_node_filters, ...rootFilters };
      if (!cypher.includes('return')) {
        cypher = cypher + ' return n,m';
      }
      const result = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return result['records'];
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  /////////////////
  //NEO4J REVISED
  async findNodesWithAdvancedSearch(relationsPropsArray: otherNodesObjProps[], neo4jQuery, header: any) {
    try {
      const { realm } = header;
      const contactNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.findMainNodesRelationsWithFilters(
        [Neo4jLabelEnum.TYPES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        relationsPropsArray,
        neo4jQuery,
      );

      children = await Promise.all(
        children.map(async (item) => {
          console.log(item);

          item.get('n').properties['id'] = item.get('n').identity.low;

          const typeNode = await this.neo4jService.getParentByIdAndFilters(
            item.get('n').properties['id'],
            [Neo4jLabelEnum.COMPONENT],
            { isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
            typeNode.get('parent').identity.low,
            typeNode.get('parent').labels,
            { isDeleted: false },
            [],
            { isDeleted: false, main: true },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          const images = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('n').identity.low,
            item.get('n').labels,
            { isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (areDocumentsExistInParent.length > 0 && images.length == 0) {
            item.get('n')['properties']['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('n')['properties']['images'] = images.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          }

          return item.get('n').properties;
        }),
      );
      const finalResponse = { ...contactNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new Error(error);
    }
  }

  async getComponentsExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getComponentsExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_ARE_NO_TYPE_OR_COMPONENT_OR_TYPE_ID_IS_WRONG) {
        there_are_no_type_or_component_or_type_id_is_wrong_object('');
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //KISMEN NEO4J REVISED
  async createComponent(file: Express.Multer.File, header: MainHeaderInterfaceWithToken, buildingKey: string) {
    let { realm, authorization } = header;
    let currentRow = 0;
    const trId = this.neo4jExcelService.keyGenerate();

    try {
      let data = [];

      //// GETTING DATA FROM AN EXCEL SCHEET

      let buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();
      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(8);
        firstSheet.eachRow({ includeEmpty: false }, function (row) {
          if (row.values.length > 12) {
            data.push(row.values);
          }
        });
      });

      /////////////////

      for (let i = 1; i < data.length; i++) {
        //////////// CHECKING EVERY DATA ALREADY EXIST
        currentRow = i + 1;

        let componentAlreadyExist = await this.neo4jExcelService.componentAlreadyExist(realm, data[i]);
        // ////////////////////////////////////////////////////////////////
        if (componentAlreadyExist.length == 0) {
          let emailAndWarranties = await this.neo4jExcelService.getValueFromRichText([data[i][2]]);

          const config = {
            headers: {
              realm: realm,
              Authorization: authorization,
            },
          };
          let retrieveAllProps = await Promise.all(
            [
              `${process.env.CONTACT_URL_FOR_DATA}/${emailAndWarranties[0]}`,
              `${process.env.STRUCTURE_URL_FOR_DATA}/${data[i][5]}/${buildingKey}`,
            ].map((endpoint) => axios.get(endpoint, config)),
          ).then(axios.spread((...allData) => allData.map((v) => v.data)));

          let typeData = await this.neo4jExcelService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPES],
            { realm, isDeleted: false },
            [Neo4jLabelEnum.TYPE],
            { name: data[i][4], isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            1,
          );

          let { warrantyDurationLabor, warrantyDurationParts, key } = typeData[0]['_fields'][1].properties;

          let getWarrantyGuarantorLaborFromType = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key, isDeleted: false },
            [Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_LABOR,
            { isDeleted: false },
            1,
          );
          let wgl = getWarrantyGuarantorLaborFromType[0]['_fields'][1].properties.referenceId;

          let getWarrantyGuarantorPartsFromType = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key, isDeleted: false },
            [Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.WARRANTY_GUARANTOR_PARTS,
            { isDeleted: false },
            1,
          );

          let wgp = getWarrantyGuarantorPartsFromType[0]['_fields'][1].properties.referenceId;

          //// CREATING COMPONENT CYPHER ALSO ITS RELATIONS AND VIRTUAL NODES
          // new version will be like this

          let wgpAndWglNames = await Promise.all(
            [
              `${process.env.CONTACT_URL_FOR_DATA}/byId/${wgp}`,
              `${process.env.CONTACT_URL_FOR_DATA}/byId/${wgl}`,
              `${process.env.CONTACT_URL_FOR_DATA}/byId/${retrieveAllProps[0]['id']}`,
            ].map((endpoint) => axios.get(endpoint, config)),
          ).then(axios.spread((...allData) => allData.map((v) => v.data)));

          let name = await this.neo4jExcelService.createComponent(
            realm,
            data[i],
            wgp,
            wgl,
            warrantyDurationLabor,
            warrantyDurationParts,
            retrieveAllProps,
            wgpAndWglNames,
            process.env.CONTACT_URL,
            process.env.STRUCTURE_URL,
            trId,
          );

          //// CREATING VIRTUAL NODES FOR SPACE NODE
          let readCypher = `MATCH (n:Types {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(t: Type {name:"${data[i][4]}",isDeleted:false}) MATCH (t)-[:PARENT_OF {isDeleted:false}]->(c :Component {name:"${name}",isDeleted:false}) return c`;
          let returnData = await this.neo4jExcelService.read(readCypher);
          let componentId = returnData.records[0]['_fields'][0].identity.low;
          let componentLabel = returnData.records[0]['_fields'][0].labels;

          const componentUrl = `${process.env.COMPONENT_URL}/${componentId}`;

          const componentKafkaObject: CreateKafkaObject = {
            parentId: retrieveAllProps[1]['id'],
            parentLabel: [Neo4jLabelEnum.SPACE],
            referenceId: componentId,
            referenceLabel: componentLabel,
            url: componentUrl,
            relationName: RelationName.HAS,
            virtualNodeLabels: [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };
          await this.kafkaService.producerSendMessage('createStructureRelation', JSON.stringify(componentKafkaObject));

          const contactKafkaObject: CreateKafkaObject = {
            parentId: retrieveAllProps[0]['id'],
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: componentId,
            referenceLabel: componentLabel,
            url: componentUrl,
            relationName: RelationName.CREATED_BY,
            virtualNodeLabels: [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };
          await this.kafkaService.producerSendMessage('createContactRelation', JSON.stringify(contactKafkaObject));

          const warrantyGuarantorPartsKafkaObject: CreateKafkaObject = {
            parentId: wgp,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: componentId,
            referenceLabel: componentLabel,
            url: componentUrl,
            relationName: RelationName.WARRANTY_GUARANTOR_PARTS,
            virtualNodeLabels: [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };

          await this.kafkaService.producerSendMessage(
            'createContactRelation',
            JSON.stringify(warrantyGuarantorPartsKafkaObject),
          );

          const warrantyGuarantorLaborKafkaObject: CreateKafkaObject = {
            parentId: wgl,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: componentId,
            referenceLabel: componentLabel,
            url: componentUrl,
            relationName: RelationName.WARRANTY_GUARANTOR_LABOR,
            virtualNodeLabels: [Neo4jLabelEnum.COMPONENT, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };

          await this.kafkaService.producerSendMessage(
            'createContactRelation',
            JSON.stringify(warrantyGuarantorLaborKafkaObject),
          );
        } else {
          throw new HttpException(component_already_exists_object(data[i][1]), 400);
        }
      }
    } catch (error) {
      await this.kafkaService.producerSendMessage(
        'deleteNodesWithTransactionId',
        JSON.stringify({ transactionId: trId }),
      );

      if (error.response?.code == CustomClassificationError.COMPONENT_ALREADY_EXISTS) {
        component_already_exists(error.response?.name, currentRow);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async multipleGet(data: ComponentGetDto, header) {
    try {
      const { componentGetArray } = data;
      const componentArray = [];
      for (let index = 0; index < componentGetArray.length; index++) {
        const component = await this.findOneNodeById(componentGetArray[index].id, header);

        componentArray.push(component);
      }
      return componentArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async multipleDelete(data: ComponentDeleteDto, header) {
    try {
      const { componentDeleteArray } = data;
      const deletedArray = [];
      for (let index = 0; index < componentDeleteArray.length; index++) {
        let component = await this.delete(componentDeleteArray[index], header);
        deletedArray.push(component);
      }

      return deletedArray;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException('node');
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async multipleCreator(dtoArray: CreateComponentDto[], header: MainHeaderInterface) {
    try {
      const createNodesArr = [];
      for (let index = 0; index < dtoArray.length; index++) {
        const component = await this.create(dtoArray[index], header);
        createNodesArr.push(component);
      }
      return createNodesArr;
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
          throw new HttpException(error.response.message, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async uploadFiles(formData: any, authorization: any) {
    try {
      const minioUrl = `${process.env.MINIO_URL}`;
      const res = await this.httpService.post(minioUrl, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async updateMainPropertyOfImageNodes(data: ImageGetDto, header) {
    try {
      const { imageArray } = data;

      for (let index = 0; index < imageArray.length; index++) {
        let checkIsExists = await this.neo4jService.findByIdAndFiltersWithoutError(+imageArray[index].id, [
          Neo4jLabelEnum.IMAGE,
        ]);

        if (checkIsExists.length == 0) return 'node bulunamadı';
        else {
          await this.neo4jService.updateByIdAndFilter(+imageArray[index].id, [Neo4jLabelEnum.IMAGE], {}, [], {
            main: imageArray[index].main,
          });
        }
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  // async qrCode(data){
  //   try {
  //     const{structure,type,authorization}=data;

  //     const structureValue = await this.httpService.post( await this.configService.get('STRUCTURE_URL'),
  //       {
  //         identifier: structure.id,
  //         label: structure.label,
  //       },
  //       { authorization });

  //     const howManyComponentsAreThere = await this.httpService.get(
  //     await this.configService.get('STRUCTURE_URL')+`/count/${structureValue.properties?.key}`,
  //     { authorization });

  //       let count=++howManyComponentsAreThere['records'][0]['_fields'][0].low;

  //     const typeValue=await this.httpService.get(await this.configService.get('TYPE_URL')+`/identifier/${type}`,{authorization});

  //   let value = await QRCode.toDataURL(`SpaceCode= ${structureValue.properties?.code} -- Type= ${typeValue.properties.name} -- ComponentCount= ${count}`);
  //   // let value = await QRCode.toDataURL('http://www.google.com');

  //    return value;

  //   } catch (error) {
  //     throw new HttpException(error,500);
  //   }
  // }

  async qrCodeV2(data) {
    try {
      let value = await QRCode.toDataURL(JSON.stringify(data));

      return value;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async addQrCodeToAllComponents(header) {
    try {
      const components = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
        isDeleted: false,
      });

      for (let index = 0; index < components.length; index++) {
        // let qrCodeV2=await this.qrCodeV2({id:components[index]['_fields'][0]['identity']['low'],labels:components[index]['_fields'][0]['labels']});
        let qrCodeV2 = await this.qrCodeV2({
          assetIdentifier: components[index]['_fields'][0]?.properties['assetIdentifier'],
          tagNumber: components[index]['_fields'][0]?.properties['tagNumber'],
        });

        await this.neo4jService.updateByIdAndFilter(
          components[index]['_fields'][0]['identity']['low'],
          components[index]['_fields'][0]['labels'],
          { isDeleted: false },
          [],
          {
            barCode: qrCodeV2.split('image/png;base64,')[1],
          },
        );
      }

      return { message: 'Nodes successfully updated', code: 200 };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async componentExample(createComponentDto: CreateComponentDto, header) {
    try {
      const { realm, authorization } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!typesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const typeNode = await this.neo4jService.findByIdAndFilters(
        +createComponentDto.parentId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
      );

      if (!typeNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      if (!createComponentDto.name || createComponentDto.name.trim() === '' || createComponentDto.name === '') {
        createComponentDto.name = typeNode.properties.name;
      }

      const component = new Component();
      const componentFinalObject = assignDtoPropToEntity(component, createComponentDto);

      let structure = componentFinalObject['structure'];
      let type = componentFinalObject['type'];

      delete componentFinalObject['structure'];

      delete componentFinalObject['structureType'];
      delete componentFinalObject['createdBy'];
      delete componentFinalObject['warrantyGuarantorParts'];
      delete componentFinalObject['warrantyGuarantorLabor'];
      const warrantyDurationUnit = componentFinalObject['warrantyDurationUnit'];
      delete componentFinalObject['warrantyDurationUnit'];

      delete componentFinalObject['images'];
      delete componentFinalObject['documents'];

      const componentNode = await this.neo4jService.createNode(componentFinalObject, [Neo4jLabelEnum.COMPONENT]);
      const uniqName = componentNode.properties.name + ' ' + componentNode.identity.low;

      await this.neo4jService.updateByIdAndFilter(
        componentNode.identity.low,
        componentNode.labels,
        { isDeleted: false },
        [],
        {
          id: componentNode.identity.low,
          name: uniqName,
        },
      );

      componentNode['properties']['id'] = componentNode['identity'].low;
      componentNode['properties']['name'] = uniqName;

      const componentUrl = `${process.env.COMPONENT_URL}/${componentNode.identity.low}`;
      const result = {
        id: componentNode['identity'].low,
        labels: componentNode['labels'],
        properties: componentNode['properties'],
      };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        typeNode.identity.low,
        typeNode.labels,
        { isDeleted: false },
        componentNode.identity.low,
        [componentNode.labels[0]],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const finalObjectArray = avaiableCreateVirtualPropsGetter(
        createComponentDto,
        createKafkaTopicArray,
        virtualProps,
      );

      await this.virtualNodeHandler.createVirtualNode(
        { id: componentNode.identity.low.toString(), label: componentNode.labels, trId: createComponentDto.trId },
        componentUrl,
        finalObjectArray,
        header,
      );

      /////////////////////////////////// create classified_by  relation for duration unit //////////////////////////////////////////////////////
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, warrantyDurationUnit);
      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      newCategoriesArr.push(newWarrantyDurationUnits);
      relationArr.push(RelationName.WARRANTY_DURATION_UNIT_BY);
      _root_idArr.push({ identifier: componentNode.identity.low, label: componentNode.labels });
      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);

      const spaceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        componentNode.identity.low,
        [componentNode.labels[0]],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );
      let constSpace;
      if (spaceVirtualNode['length'] > 0) {
        const url = spaceVirtualNode[0].get('children').properties.url;

        if (spaceVirtualNode[0].get('children').properties.urlType == 'POST') {
          constSpace = await this.httpService.post(
            url,
            {
              identifier: spaceVirtualNode[0].get('children').properties.referenceId,
              label: spaceVirtualNode[0].get('children').properties.referenceLabel,
            },
            { authorization },
          );
        } else {
          constSpace = await this.httpService.get(url, { authorization });
        }

        result.properties['spaceName'] = constSpace.properties.name;

        if (constSpace.properties) {
          await this.neo4jService.updateByIdAndFilter(
            componentNode.identity.low,
            [componentNode.labels[0]],
            { isDeleted: false },
            [],
            {
              id: componentNode['identity'].low,
              spaceName: constSpace.properties.name,
            },
          );
          result.properties['spaceName'] = constSpace.properties.name;
        }
      }

      // let qrCodeV2 =  await this.qrCodeV2({id:result.id,labels:result.labels});
      let qrCodeV2 = await this.qrCodeV2({
        assetIdentifier: result?.properties['assetIdentifier'],
        tagNumber: result?.properties['tagNumber'],
      });

      await this.neo4jService.updateByIdAndFilter(
        componentNode.identity.low,
        componentNode.labels,
        { isDeleted: false },
        [],
        {
          barCode: qrCodeV2.split('image/png;base64,')[1],
        },
      );

      return result;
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
          throw new HttpException(error.response.message, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getComponentsWithSystems(headers) {
    const { realm, authorization } = headers;
    try {
      const systemRelations = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.SYSTEM],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.SYSTEM_OF,
        { isDeleted: false },
        '',
      );
      const systemRelationMapped = systemRelations.map((record) => {
        const system = record.get('parent');
        const component = record.get('children');

        return {
          id: component.identity.low,
          labels: component.labels,
          ...component.properties,
          system: {
            id: system.identity.low,
            labels: system.labels,
            ...system.properties,
          },
        };
      });

      const componentsQuery = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
        isDeleted: false,
      });
      const componentsQueryMapped = await Promise.all(
        componentsQuery.map(async (record) => {
          const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
            record.get('n').identity.low,

            record.get('n').labels,

            { isDeleted: false },

            ['Virtual', 'FacilityStructure'],

            { isDeleted: false },

            RelationName.HAS_VIRTUAL_RELATION,

            { isDeleted: false },

            1,
          );

          console.log(virtualNodes);

          const location = await Promise.all(
            virtualNodes.map(async (virtualNode) => {
              const url = virtualNode.get('children').properties.url;

              if (virtualNode.get('children').properties.urlType === 'POST') {
                const result = await this.httpService.post(
                  url,

                  {
                    identifier: virtualNode.get('children').properties.referenceId.toString(),

                    label: virtualNode.get('children').properties.referenceLabel,
                  },

                  { authorization },
                );

                return result;
              } else {
                const result2 = await this.httpService.get(url, { authorization });

                return result2;
              }
            }),
          );

          const component = record.get('n');
          const objectWithSystemIndex = systemRelationMapped.findIndex((item) => item.id == component.identity.low);
          return {
            id: component.identity.low,
            labels: component.labels,
            ...component.properties,
            location: location.map((item) => {
              return {
                id: item.id,
                labels: item.labels,
                ...item.properties,
              };
            }),
            system: objectWithSystemIndex >= 0 ? systemRelationMapped[objectWithSystemIndex].system : null,
          };
        }),
      );
      console.log(componentsQueryMapped);

      return componentsQueryMapped;
    } catch (error) {
      throw error;
    }
  }

  async changeDesigoComponentProperty(data: UpdateDesigoComponentProperty, header) {
    try {
      const { realm, authorization } = header;
      const { id, isDesigoComponent } = data;

      if (isDesigoComponent) {
        const node = await this.neo4jService.getParentByIdAndFilters(
          +id,
          [Neo4jLabelEnum.COMPONENT],
          { isDeleted: false, isActive: true },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
        if (node.get('children').properties.tagNumber && node.get('children').properties.tagNumber.trim() !== '') {
          const existingComponents = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPONENT], {
            tagNumber: node.get('children').properties.tagNumber,
            isDeleted: false,
          });

          if (existingComponents.length > 1) {
            throw new HttpException('Tag number already exists', 400);
          }
        }
      }

      const componentNode = await this.neo4jService.findByIdAndFilters(id, [Neo4jLabelEnum.COMPONENT], {
        isDeleted: false,
      });

      if (componentNode.length === 0) {
        AssetNotFoundException('node');
      }

      const updateDesigoComponentProperty = await this.neo4jService.updateByIdAndFilter(
        id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [],
        {
          isDesigoComponent,
        },
      );

      return { id: updateDesigoComponentProperty.identity.low, ...updateDesigoComponentProperty.properties };
    } catch (error) {
      if (error.status == 400) {
        throw new HttpException(error, error.status);
      } else throw new HttpException(error, 500);
    }
  }

  async updateComponentStructure(updateComponentStructureDto: UpdateComponentStructureDto, header: any) {
    try {
      const node = await this.neo4jService.getParentByIdAndFilters(
        +updateComponentStructureDto.id,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      // Update virtual node for structure
      const componentUrl = `${process.env.COMPONENT_URL}/${node.get('children').identity.low}`;
      const finalObjectArray = await avaiableUpdateVirtualPropsGetter(
        { structure: updateComponentStructureDto.structure, structureType: 'Structure' },
        updateKafkaTopicArray,
        virtualProps,
      );

      await this.virtualNodeHandler.updateVirtualNode(
        {
          id: updateComponentStructureDto.id.toString(),
          label: [Neo4jLabelEnum.COMPONENT],
          trId: updateComponentStructureDto.trId,
        },
        componentUrl,
        finalObjectArray,
        header,
      );

      return node.get('children');
    } catch (error) {
      const code = error.response?.code;

      if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.WRONG_PARENT) {
          throw new WrongIdProvided();
        }
        if (error.response?.code == CustomAssetError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async updateComponentsInStructureToNewLocation(
    updateComponentInStructureToNewLocationDto: UpdateComponentInStructureToNewLocationDto,
    header: any,
  ) {
    try {
      const { oldLocationId, newLocation } = updateComponentInStructureToNewLocationDto;
      const components = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, referenceId: oldLocationId },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );
      const mappedComponents = components.map((component) => component.get('parent'));

      for (const component of mappedComponents) {
        await this.updateComponentStructure(
          {
            id: component.identity.low.toString(),
            structure: { id: newLocation.id, code: newLocation.code, label: newLocation.label },
            trId: 'tr_' + generateUuid(),
          },
          header,
        );
      }

      return components;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async multipleGetByCode(data: ComponentGetDtoCode, header) {
    try {
      const { componentGetArray } = data;
      const componentArray = [];
      for (let index = 0; index < componentGetArray.length; index++) {
        const component = await this.findOneNodeByCode(componentGetArray[index].code, header);

        componentArray.push(component);
      }
      return componentArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findOneNodeByCode(code: string, header: any) {
    //! here
    try {
      const { realm, language, authorization } = header;

      const nodes = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false, entegrasyonID: code }

      );
      if (!nodes || nodes.length === 0) {
        throw new AssetNotFoundException(code);
      }
      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.CREATED_BY,
        { isDeleted: false },
        1,
      );

      if (createdByNode.length > 0) {
        nodes[0].get('n').properties['createdBy'] = createdByNode[0].get('children').properties.referenceId;
      }

      const spaceNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.LOCATED_IN,
        { isDeleted: false },
        1,
      );

      if (spaceNode.length > 0) {
        nodes[0].get('n').properties['structure'] = {
          identifier: spaceNode[0].get('children').properties.referenceId,
          label: spaceNode[0].get('children').properties.referenceLabel,
          code: spaceNode[0].get('children').properties?.code,
        };

        nodes[0].get('n').properties['structureName'] = spaceNode[0].get('children').properties.name;
      }

      const warrantyGuaranorLaborNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_LABOR,
        { isDeleted: false },
        1,
      );

      if (warrantyGuaranorLaborNode.length > 0) {
        nodes[0].get('n').properties['warrantyGuarantorLabor'] =
          warrantyGuaranorLaborNode[0].get('children').properties.referenceId;
      }

      const warrantyGuaranorPartsNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['Virtual'],
        { isDeleted: false },
        RelationName.WARRANTY_GUARANTOR_PARTS,
        { isDeleted: false },
        1,
      );

      if (warrantyGuaranorPartsNode.length > 0) {
        nodes[0].get('n').properties['warrantyGuarantorParts'] =
          warrantyGuaranorPartsNode[0].get('children').properties.referenceId;
      }

      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        ['DurationUnit'],
        { isDeleted: false },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (warrantyDurationUnitNode.length > 0) {
        nodes[0].get('n').properties['warrantyDurationUnit'] =
          warrantyDurationUnitNode[0].get('children').properties.code;
      }

      const typeNode = await this.neo4jService.getParentByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (typeNode.length > 0) {
        nodes[0].get('n').properties['type'] = typeNode.get('parent').identity.low;
      }

      const areDocumentsExistInParent = await this.neo4jService.findChildrensByIdAndFilters(
        typeNode.get('parent').identity.low,
        typeNode.get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, main: true },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      const images = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        nodes?.[0]?.get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (areDocumentsExistInParent.length > 0 && images.length == 0) {
        nodes[0].get('n').properties['imagesOfParent'] = areDocumentsExistInParent.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      } else {
        nodes[0].get('n').properties['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      }

      // documents
      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        nodes?.[0]?.get('n').identity.low,
        nodes?.[0]?.get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        nodes[0].get('n').properties['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      } else {
        nodes[0].get('n').properties['documents'] = [];
      }

      return nodes;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
