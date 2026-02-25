import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  CannotProcessExternalNodes,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { Type } from '../entities/types.entity';
import { fieldSorter, NestKafkaService, nodeHasChildException } from '@signumtte/ifmcommon';
import { GeciciInterface } from 'src/common/interface/gecici.interface';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicFilterPropertiesAdderAndAddParameterKeyNew,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { CreateTypesDto, TypeGetDto, TypeSuperSetEnum } from '../dto/create.types.dto';
import { UpdateTypesDto } from '../dto/update.tpes.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  cannot_process_external_node,
  has_children_error,
  invalid_classification,
  invalid_measurement_unit_classification,
  node_not_found,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { CustomAssetError, CustomTreeError } from 'src/common/const/custom.error.enum';
import { NodeNotFound, WrongIdProvided } from 'src/common/bad.request.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { PaginationParams } from 'src/common/commonDto/pagination.dto';
import { AscendingEnum } from 'src/common/const/pagination.enum';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { TypeInterface } from 'src/common/interface/type.interface';
import { ExportExcelDtoForType } from 'sgnm-neo4j-excel/dist/dtos/export-import.dtos';
import {
  MainHeaderInterface,
  MainHeaderInterfaceWithToken,
  UserInformationInterface,
} from 'sgnm-neo4j-excel/dist/interfaces/header.interface';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
const axios = require('axios');
const exceljs = require('exceljs');
const moment = require('moment');
import {
  default_error,
  there_is_no_type_object,
  type_already_exists,
  type_already_exists_object,
} from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';

import { int } from 'neo4j-driver';
import { createKafkaTopicArray, updateKafkaTopicArray, virtualProps } from 'src/common/const/virtual.node.properties';
import { SuperSet } from 'src/common/const/type.superSet.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { SearchByIdDto } from '../dto/searchById.types.dto';
import { VirtualNodeDto } from '../dto/virtual.node.dto';
import { FileObjectNode } from 'src/common/baseobject/file.object.node';
import { BaseFormdataObject } from 'src/common/baseobject/base.formdata.object';
import { there_is_no_type, there_is_no_type_objectV2 } from 'src/common/const/custom.type.error';
import { CustomTypeError } from 'src/common/const/custom.type.enum';
import { GetRelatedNodesArgs, GetRelatedNodesBatchArgs, RelatedNodesData } from '../types/types.respository';

const FormData = require('form-data');

@Injectable()
export class TypesRepository implements TypeInterface<Type> {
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

  async getRelatedNodes({
    sourceNodeId,
    sourceNodeLabels,
    targetNodeLabels,
    relationLabel,
  }: GetRelatedNodesArgs): Promise<RelatedNodesData[]> {
    try {
      let queryRecords;
      // Spare ve Resource için de normal query kullan (warehouse koşulu kaldırıldı)
      queryRecords = await this.neo4jService.findChildrensByIdAndFilters(
        +sourceNodeId,
        sourceNodeLabels,
        { isDeleted: false },
        targetNodeLabels,
        { isDeleted: false },
        relationLabel,
        { isDeleted: false },
        '',
      );

      if (targetNodeLabels.includes(Neo4jLabelEnum.SPARE) || targetNodeLabels.includes(Neo4jLabelEnum.RESOURCE)) {
        return queryRecords
          .map((record) => ({
            node: record.get('children'),
            relationships: record.get('relation')?.properties || {},
          }))
          .map(({ node, relationships }) => {
            node.relationship = relationships;
            const { identity, ...nodeData } = node;
            return {
              nodes: {
                ...nodeData,
                properties: {
                  ...nodeData.properties,
                },
                id: identity.low,
              },
            };
          });
      } else {
        return queryRecords
          .map((record) => ({ node: record.get('children'), relationships: record.get('children') }))
          .map(({ node, relationships }) => {
            const { identity, ...nodeData } = node;
            return {
              nodes: {
                ...nodeData,
                properties: {
                  ...nodeData.properties,
                },
                id: identity.low,
              },
              relationships,
            };
          });
      }
    } catch (e) {
      throw e;
    }
  }

  /**
   * OPTIMIZED: Batch loading for related nodes - fetches all related nodes for multiple source nodes in a single query
   * This significantly reduces N+1 query problems
   * Returns Map<string, any[]> for materials (multiple per type) or Map<string, any> for measurement units (single per type)
   */
  async getRelatedNodesBatch({
    sourceNodeIds,
    sourceNodeLabels,
    targetNodeLabels,
    relationLabel,
    userLanguage,
  }: GetRelatedNodesBatchArgs): Promise<Map<string, any[]>> {
    try {
      if (!sourceNodeIds || sourceNodeIds.length === 0) {
        return new Map();
      }
      // Build Cypher query for batch loading
      const sourceLabelStr = sourceNodeLabels.map((label) => `:${label}`).join('');
      const targetLabelStr = targetNodeLabels.map((label) => `:${label}`).join('');
      
      // Check if this is for measurement units (single result per type)
      const isMeasurementUnit = targetNodeLabels.includes(Neo4jLabelEnum.MEASUREMENT_UNIT);
      
      let cypher = `
        MATCH (source${sourceLabelStr})
        WHERE id(source) IN $sourceNodeIds AND source.isDeleted = false
        MATCH (source)-[r:${relationLabel}]->(target${targetLabelStr})
        WHERE target.isDeleted = false
      `;

      // Add language filter for measurement units
      if (userLanguage && isMeasurementUnit) {
        cypher += ` AND target.properties.language = $userLanguage`;
      }

      cypher += `
        RETURN id(source) as sourceId, target, r
        ORDER BY sourceId
      `;

      const parameters: any = {
        sourceNodeIds: sourceNodeIds.map((id) => parseInt(id)),
      };

      if (userLanguage) {
        parameters.userLanguage = userLanguage;
      }

      const result = await this.neo4jService.read(cypher, parameters);
      // Group results by source node ID
      const resultMap = new Map<string, any[]>();

      for (const record of result.records) {
        const sourceId = record.get('sourceId').toString();
        const target = record.get('target');
        const relation = record.get('r');

        if (!resultMap.has(sourceId)) {
          resultMap.set(sourceId, []);
        }

        const { identity, ...nodeData } = target;
        const node = {
          ...nodeData,
          properties: {
            ...nodeData.properties,
          },
          id: identity.low,
        };

        // For Spare/Resource, include relationship properties
        if (targetNodeLabels.includes(Neo4jLabelEnum.SPARE) || targetNodeLabels.includes(Neo4jLabelEnum.RESOURCE)) {
          node.relationship = relation?.properties || {};
          if (node.properties.count === undefined || node.properties.count === null) {
            node.properties.count = 0.0;
          }
        }

        resultMap.get(sourceId).push(node);
      }

      // Ensure all source IDs have an entry (even if empty)
      for (const sourceId of sourceNodeIds) {
        if (!resultMap.has(sourceId)) {
          resultMap.set(sourceId, []);
        }
      }

      return resultMap;
    } catch (e) {
      console.error('Error in getRelatedNodesBatch:', e);
      throw e;
    }
  }

  async findWithSearchStringByColumnLimitedById(
    searchDto: any,
    header: any,
    neo4jQuery: any,
    searchColumn: any,
    searchString: any,
    searchType: any,
  ) {
    try {
      const { realm } = header;
      const { typeIdObjectArray } = searchDto;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const typeIdArray = typeIdObjectArray.map((typeIdObject) => {
        return typeIdObject.id;
      });
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumnLimitedByChildrenIds(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
        typeIdArray,
      );

      //
      const totalCount = matchedNodes?.length || 0;
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...typesNode[0].get('n').properties, totalCount, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWithLimitedIdSearchString(header: any, searchIdDto: SearchByIdDto, neo4jQuery: any, searchString: any) {
    try {
      const { realm, language } = header;
      const { typeIdObjectArray } = searchIdDto;

      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const typeIdArray = typeIdObjectArray.map((typeIdObject) => {
        return typeIdObject.id;
      });

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children = await this.searchStringRepository.searchByStringWithLimitedByChildrenIds(
        typesNode[0].get('n').identity.low,
        typesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        'PARENT_OF',
        { isDeleted: false },
        '',
        neo4jQuery,
        searchString,
        typeIdArray,
      );

      const totalCount = children?.length || 0;
      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          const measurementUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.MEASUREMENT_UNIT],
            { isDeleted: false, language: language },
            RelationName.MEASUREMENT_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (measurementUnitNode.length > 0) {
            item.get('children').properties['measurementUnit'] = measurementUnitNode[0]['_fields'][1].properties.name;
          }

          const imageNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.IMAGE],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (imageNodes.length > 0) {
            item.get('children').properties['images'] = imageNodes.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['images'] = [];
          }

          const documentNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.DOCUMENT],
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            1,
          );

          if (documentNodes.length > 0) {
            item.get('children').properties['documents'] = documentNodes.map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['documents'] = [];
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...typesNode[0].get('n').properties, totalCount, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  int(value: number): any {
    return int(value);
  }
  // image çalışıyor
  async findByKey(key: string, header) {
    try {
      const { language } = header;

      const nodes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key },
        ['Virtual'],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );

      if (!nodes.length) {
        throw new HttpException(node_not_found({ node1: '', node2: '' }), 404);
      }

      nodes.map((record) => {
        record.get('children').properties.type;
        nodes[0].get('parent').properties[record.get('children').properties.type] =
          record.get('children').properties.referenceId;
      });

      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (warrantyDurationUnitNode.length > 0) {
        nodes[0].get('parent').properties['warrantyDurationUnit'] =
          warrantyDurationUnitNode[0].get('children').properties.code;
      }

      const durationUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (durationUnitNode.length > 0) {
        nodes[0].get('parent').properties['durationUnit'] = durationUnitNode[0].get('children').properties.code;
      }

      const categoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode.length > 0) {
        nodes[0].get('parent').properties['category'] = categoryNode[0].get('children').properties.code;
      }

      const assetTypeNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.ASSET_TYPE_BY,
        { isDeleted: false },
        1,
      );

      if (assetTypeNode.length > 0) {
        nodes[0].get('parent').properties['assetType'] = assetTypeNode[0].get('children').properties.code;
      }

      const typeCategoryNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false, language: language },
        RelationName.TYPE_CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (typeCategoryNode.length > 0) {
        nodes[0].get('parent').properties['typeCategory'] = typeCategoryNode[0].get('children').properties.code;
      }

      const brandModelNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.BRAND_BY,
        { isDeleted: false },
        1,
      );

      if (brandModelNode.length > 0) {
        nodes[0].get('parent').properties['brandModel'] = brandModelNode[0].get('children').properties.code;
      }

      const imagesNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (imagesNode.length > 0) {
        for (let i = 0; i < imagesNode.length; i++) {
          imagesNode[i].get('children').properties['id'] = imagesNode[i].get('children')['identity'].low;
          nodes[0].get('parent').properties['images'].push(imagesNode[i].get('children').properties);
        }
      } else {
        nodes[0].get('parent').properties['images'] = [];
      }

      const documentNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, key: nodes[0].get('parent').properties.key },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documentNode.length > 0) {
        for (let i = 0; i < documentNode.length; i++) {
          documentNode[i].get('children').properties['id'] = documentNode[i].get('children')['identity'].low;
          nodes[0].get('parent').properties['documents'].push(documentNode[i].get('children').properties);
        }
      } else {
        nodes[0].get('parent').properties['documents'] = [];
      }

      return nodes[0].get('parent');
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  // image çalışıyor
  async findOneNodeById(id: string, header) {
    try {
      const { language } = header;

      const nodes = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );

      if (!nodes.length) {
        throw new HttpException(node_not_found({ node1: '' }), 404);
      }

      nodes.map((record) => {
        record.get('children').properties.type;
        nodes[0].get('parent').properties[record.get('children').properties.type] =
          record.get('children').properties.referenceId;
      });

      const warrantyDurationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        ['DurationUnit'],
        { isDeleted: false, language: language },
        RelationName.WARRANTY_DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (warrantyDurationUnitNode.length > 0) {
        nodes[0].get('parent').properties['warrantyDurationUnit'] =
          warrantyDurationUnitNode[0].get('children').properties.code;
      }

      const durationUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        ['DurationUnit'],
        { isDeleted: false, language: language },
        RelationName.DURATION_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (durationUnitNode.length > 0) {
        nodes[0].get('parent').properties['durationUnit'] = durationUnitNode[0].get('children').properties.code;
      }

      const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        ['OmniClass23'],
        { isDeleted: false, language: language },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (categoryNode.length > 0) {
        nodes[0].get('parent').properties['category'] = categoryNode[0].get('children').properties.code;
      }

      const assetTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        ['AssetType'],
        { isDeleted: false, language: language },
        RelationName.ASSET_TYPE_BY,
        { isDeleted: false },
        1,
      );

      if (assetTypeNode.length > 0) {
        nodes[0].get('parent').properties['assetType'] = assetTypeNode[0].get('children').properties.code;
      }

      const typeCategoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.TYPE_CLASSIFIED_BY,
        { isDeleted: false },
        1,
      );

      if (typeCategoryNode.length > 0) {
        nodes[0].get('parent').properties['typeCategory'] = typeCategoryNode[0].get('children').properties.code;
      }

      const brandModelNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.BRAND_BY,
        { isDeleted: false },
        1,
      );

      if (brandModelNode.length > 0) {
        nodes[0].get('parent').properties['brandModel'] = brandModelNode[0].get('children').properties.code;
      }

      const measurementUnitNode = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false, language: language },
        RelationName.MEASUREMENT_UNIT_BY,
        { isDeleted: false },
        1,
      );

      if (measurementUnitNode.length > 0) {
        nodes[0].get('parent').properties['measurementUnit'] = measurementUnitNode[0].get('children').properties.code;
      }
      let resourceRelatedToType;
      let spareRelatedToType = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (spareRelatedToType.length > 0) {
        spareRelatedToType[0].get('children').properties.id = spareRelatedToType[0].get('children').identity.low;
        spareRelatedToType[0].get('children').properties.labels = spareRelatedToType[0].get('children').labels;
        if (measurementUnitNode.length > 0) {
          spareRelatedToType[0].get('children').properties.measurmentUnit =
            measurementUnitNode[0].get('children').properties.code;
          spareRelatedToType[0].get('children').properties.measurmentUnit__name1 =
            measurementUnitNode[0].get('children').properties.name;
        }
        nodes[0].get('parent').properties['spareRelatedToType'] = spareRelatedToType[0].get('children').properties;
      } else {
        resourceRelatedToType = await this.neo4jService.findChildrensByIdAndFilters(
          nodes[0].get('parent').identity.low,
          nodes[0].get('parent').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        if (resourceRelatedToType.length > 0) {
          resourceRelatedToType[0].get('children').properties.id =
            resourceRelatedToType[0].get('children').identity.low;
          resourceRelatedToType[0].get('children').properties.labels = resourceRelatedToType[0].get('children').labels;
          if (measurementUnitNode.length > 0) {
            resourceRelatedToType[0].get('children').properties.measurmentUnit =
              measurementUnitNode[0].get('children').properties.code;
            resourceRelatedToType[0].get('children').properties.measurmentUnit__name1 =
              measurementUnitNode[0].get('children').properties.name;
          }
          nodes[0].get('parent').properties['resourceRelatedToType'] =
            resourceRelatedToType[0].get('children').properties;
        }
      }

      // images
      const images = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.IMAGE_OF,
        { isDeleted: false },
        1,
      );

      if (images && images.length > 0) {
        nodes[0].get('parent')['properties']['images'] = images.map((image) => {
          image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
          return image['_fields'][1]['properties'];
        });
      } else {
        nodes[0].get('parent')['properties']['images'] = [];
      }

      // documents
      const documents = await this.neo4jService.findChildrensByIdAndFilters(
        nodes[0].get('parent').identity.low,
        nodes[0].get('parent').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.DOCUMENT_OF,
        { isDeleted: false },
        1,
      );

      if (documents && documents.length) {
        nodes[0].get('parent')['properties']['documents'] = documents.map((document) => {
          document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
          return document['_fields'][1]['properties'];
        });
      } else {
        nodes[0].get('parent')['properties']['documents'] = [];
      }

      return nodes[0].get('parent');
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.NODE_NOT_FOUND) {
        throw new AssetNotFoundException(id);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async findRootByRealm(header) {
    try {
      const { realm } = header;
      let node = await this.neo4jService.findByLabelAndNotLabelAndFiltersWithTreeStructure(
        [Neo4jLabelEnum.TYPES],
        [],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.TYPE],
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
      );

      if (!node) {
        throw new HttpException(node_not_found({}), 400);
      }

      node = await this.neo4jService.changeObjectChildOfPropToChildren(node);
      return node;
    } catch (error) {
      const code = error.response?.code;

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomAssetError.NODE_NOT_FOUND) {
          NodeNotFound();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async create(createTypesDto: CreateTypesDto, header, files) {
    try {
      const { realm, authorization, language } = header;

      if (!Object.values(SuperSet)?.includes(createTypesDto.superSet)) {
        throw new HttpException('Super set is undefined or wrong ', 400);
      }

      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      if (!createTypesDto['measurementUnit'] || createTypesDto['measurementUnit'].length == 0) {
        throw new HttpException(invalid_measurement_unit_classification(), 400);
      }

      const assetTypesLabel = 'AssetType' + '_' + language;

      const assetTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [assetTypesLabel],
        { realm, isDeleted: false },
        [],
        { code: createTypesDto.assetType, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (assetTypes.length === 0) {
        throw new HttpException(invalid_classification(), 400);
      }

      //check if manufacturer exist
      const manufacturer = await this.httpService.get(`${process.env.CONTACT_URL}/${createTypesDto.manufacturer}`, {
        authorization,
      });

      if (!createTypesDto.name || createTypesDto.name.trim() === '') {
        const categoryData = await this.neo4jService.findByLabelAndFilters(['TypeClassification'], {
          language,
          code: createTypesDto.typeCategory,
          realm: 'Signum',
          isDeleted: false,
        });

        createTypesDto['name'] =
          manufacturer.properties.company +
          ' ' +
          createTypesDto.modelNo +
          ' ' +
          categoryData[0].get('n').properties.name;
      }

      const type = new Type();
      const typeObject = assignDtoPropToEntity(type, createTypesDto);

      delete typeObject['manufacturer'];
      delete typeObject['createdBy'];
      delete typeObject['warrantyGuarantorParts'];
      delete typeObject['warrantyGuarantorLabor'];

      delete typeObject['assetType'];
      delete typeObject['warrantyDurationUnit'];
      delete typeObject['durationUnit'];
      delete typeObject['category'];

      delete typeObject['typeCategory'];
      delete typeObject['brandModel'];
      delete typeObject['measurementUnit'];

      const finalObjectArray = avaiableCreateVirtualPropsGetter(createTypesDto, createKafkaTopicArray, virtualProps);

      for (let index = 0; index < finalObjectArray.length; index++) {
        const url =
          (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;

        const contact = await this.httpService.get(url, { authorization });
      }

      delete typeObject['images'];
      delete typeObject['documents'];

      //upload files ------ start
      const images = [];
      const documents = [];

      if (files && files.length > 0) {
        const imagesFormdata = new FormData();
        const documentsFormdata = new FormData();

        for (const file of files) {
          if (file.fieldname == 'documents') {
            documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
          } else if (file.fieldname == 'images') {
            imagesFormdata.append('images', file.buffer, { filename: file.originalname } as any);
          }
        }

        // images
        imagesFormdata.append('realmName', realm.toLowerCase());
        imagesFormdata.append('folderName', typeObject['key'] + '/images');

        const resImages = await this.uploadFiles(imagesFormdata, authorization);

        for (let i = 0; i < resImages.uploadedFiles.length; i++) {
          const imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = createTypesDto['images'][i]['main'];
          imageObject['typeKey'] = typeObject['key'];
          const createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', typeObject['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          const documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = createTypesDto['documents'][i]['type'];
          documentObject['typeKey'] = typeObject['key'];
          const createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      //upload files ------ end

      const typeNode = await this.neo4jService.createNode(typeObject, [Neo4jLabelEnum.TYPE]);

      typeNode['properties']['id'] = typeNode['identity'].low;

      await this.neo4jService.updateByIdAndFilter(
        typeNode['identity'].low,
        [typeNode['labels'][0]],
        { isDeleted: false },
        [],
        {
          id: typeNode['identity'].low,
        },
      );
      const result = { id: typeNode['identity'].low, labels: typeNode['labels'], properties: typeNode['properties'] };

      // await this.neo4jService.addParentRelationByIdAndFilters(result['id'], {}, rootNode[0].get('n').identity.low, {});

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootNode[0].get('n').identity.low,
        rootNode[0].get('n').labels,
        { isDeleted: false },
        result['id'],
        result.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const typeUrl = `${process.env.TYPE_URL}/${typeNode.identity.low}`;

      await this.virtualNodeHandler.createVirtualNode(
        { id: typeNode.identity.low.toString(), label: typeNode.labels, trId: createTypesDto.trId },
        typeUrl,
        finalObjectArray,
        header,
      );

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (const image of images) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            typeNode.identity.low,
            typeNode.labels,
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
        for (const document of documents) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            typeNode.identity.low,
            typeNode.labels,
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

      /////////////////////////////////// create classified_by  relations for duration unit, warranty duration unit, asset type, category ////////////

      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];
      const newAssetTypes = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['assetType']);
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(
        realm,
        createTypesDto['warrantyDurationUnit'],
      );
      const newDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['durationUnit']);
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['category']);

      const newTypeCategories = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['typeCategory']);
      const newBrandModels = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['brandModel']);

      const newUnit = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['measurementUnit']);

      newCategoriesArr.push(newAssetTypes);
      newCategoriesArr.push(newWarrantyDurationUnits);
      newCategoriesArr.push(newDurationUnits);
      newCategoriesArr.push(newCategories);

      newCategoriesArr.push(newTypeCategories);
      newCategoriesArr.push(newBrandModels);
      newCategoriesArr.push(newUnit);

      relationArr.push(
        RelationName.ASSET_TYPE_BY,
        RelationName.WARRANTY_DURATION_UNIT_BY,
        RelationName.DURATION_UNIT_BY,
        RelationName.CLASSIFIED_BY,
        RelationName.TYPE_CLASSIFIED_BY,
        RelationName.BRAND_BY,
        RelationName.MEASUREMENT_UNIT_BY,
      );
      _root_idArr.push(
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
      );
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async update(_id: string, updateTypeDto: any, header, files) {
    try {
      const { realm, authorization, language } = header;

      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      // if external node, then it can not be updated
      if (node.get('children').properties.externalNode && !header.isexternalrequest) {
        throw new HttpException(cannot_process_external_node({ no: node.get('children').identity.low }), 400);
      }

      if (updateTypeDto.assetType) {
        const assetTypesLabel = 'AssetType' + '_' + language;

        const assetTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
          [assetTypesLabel],
          { realm, isDeleted: false },
          [Neo4jLabelEnum.ASSET_TYPE],
          { code: updateTypeDto.assetType, isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );

        if (assetTypes.length === 0) {
          throw new HttpException(invalid_classification(), 400);
        }
      }

      /////////////////////////////////// update classified_by  relations for duration unit, warranty duration unit, asset type, category //////////////////
      const warrantyDurationUnit = updateTypeDto['warrantyDurationUnit'];
      delete updateTypeDto['warrantyDurationUnit'];
      const durationUnit = updateTypeDto['durationUnit'];
      delete updateTypeDto['durationUnit'];
      const category = updateTypeDto['category'];
      delete updateTypeDto['category'];
      const assetType = updateTypeDto['assetType'];
      delete updateTypeDto['assetType'];
      const typeCategory = updateTypeDto['typeCategory'];
      delete updateTypeDto['typeCategory'];
      const brandModel = updateTypeDto['brandModel'];
      delete updateTypeDto['brandModel'];
      const measurementUnit = updateTypeDto['measurementUnit'];
      delete updateTypeDto['measurementUnit'];

      const newAssetTypes = await this.nodeRelationHandler.getNewCategories(realm, assetType);
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, warrantyDurationUnit);
      const newDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, durationUnit);
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, category);
      const newTypeCategories = await this.nodeRelationHandler.getNewCategories(realm, typeCategory);
      const newBrandModels = await this.nodeRelationHandler.getNewCategories(realm, brandModel);
      const newMeasurementUnit = await this.nodeRelationHandler.getNewCategories(realm, measurementUnit);

      const oldCategories = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.CLASSIFIED_BY,
      );
      const oldAssetTypes = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.ASSET_TYPE_BY,
      );
      const oldDurationUnits = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.DURATION_UNIT_BY,
      );
      const oldWarrantyDurationUnits = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.WARRANTY_DURATION_UNIT_BY,
      );
      const oldTypeCategories = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.TYPE_CLASSIFIED_BY,
      );
      const oldBrandModels = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.BRAND_BY,
      );

      const oldMeasurementUnit = await this.nodeRelationHandler.getOldCategories(
        node['_fields'][1].properties.key,
        node['_fields'][1].labels,
        RelationName.MEASUREMENT_UNIT_BY,
      );

      const categoriesArr = [];
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];

      categoriesArr.push(oldWarrantyDurationUnits);
      newCategoriesArr.push(newWarrantyDurationUnits);
      relationArr.push(RelationName.WARRANTY_DURATION_UNIT_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldDurationUnits);
      newCategoriesArr.push(newDurationUnits);
      relationArr.push(RelationName.DURATION_UNIT_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldCategories);
      newCategoriesArr.push(newCategories);
      relationArr.push(RelationName.CLASSIFIED_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldAssetTypes);
      newCategoriesArr.push(newAssetTypes);
      relationArr.push(RelationName.ASSET_TYPE_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldTypeCategories);
      newCategoriesArr.push(newTypeCategories);
      relationArr.push(RelationName.TYPE_CLASSIFIED_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldBrandModels);
      newCategoriesArr.push(newBrandModels);
      relationArr.push(RelationName.BRAND_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      categoriesArr.push(oldMeasurementUnit);
      newCategoriesArr.push(newMeasurementUnit);
      relationArr.push(RelationName.MEASUREMENT_UNIT_BY);
      _root_idArr.push({ identifier: node['_fields'][1].identity.low, label: node['_fields'][1].label });

      await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

      const typeUrl = `${process.env.TYPE_URL}/${node.get('children').identity.low}`;

      const finalObjectArray = await avaiableUpdateVirtualPropsGetter(
        updateTypeDto,
        updateKafkaTopicArray,
        virtualProps,
      );

      for (let index = 0; index < finalObjectArray.length; index++) {
        let url = await this.configService.get(finalObjectArray[index].url);
        url = url + '/' + finalObjectArray[index].referenceId;
        await this.httpService.get(url, { authorization });
      }

      await this.virtualNodeHandler.updateVirtualNode(
        { id: _id, label: [Neo4jLabelEnum.TYPE], trId: updateTypeDto.trId },
        typeUrl,
        finalObjectArray,
        header,
      );
      delete updateTypeDto['manufacturer'];
      delete updateTypeDto['createdBy'];
      delete updateTypeDto['warrantyGuarantorParts'];
      delete updateTypeDto['warrantyGuarantorLabor'];

      // delete or update files
      // delete
      if (updateTypeDto['deleteFiles'] && updateTypeDto['deleteFiles'].length > 0) {
        for (const deleteFile of updateTypeDto['deleteFiles']) {
          // await this.deleteFile(deleteFile.url, realm.toLowerCase(), authorization);

          await this.neo4jService.updateByIdAndFilter(deleteFile.id, deleteFile.labels, { isDeleted: false }, [], {
            isDeleted: true,
          });
        }
      }

      // update
      const oldImages = updateTypeDto['images']
        ? updateTypeDto['images'].filter((item) => {
            let i = 0;
            updateTypeDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      const oldDocuments = updateTypeDto['documents']
        ? updateTypeDto['documents'].filter((item) => {
            let i = 0;
            updateTypeDto['deleteFiles'].forEach((element) => {
              if (item.id == element.id) {
                i = 1;
              }
            });
            return i === 1 ? false : true;
          })
        : [];

      for (const oldImage of oldImages) {
        await this.neo4jService.updateByIdAndFilter(oldImage.id, oldImage.labels, { isDeleted: false }, [], {
          main: oldImage.main,
        });
      }

      for (const oldDocument of oldDocuments) {
        await this.neo4jService.updateByIdAndFilter(oldDocument.id, oldDocument.labels, { isDeleted: false }, [], {
          type: oldDocument.type,
        });
      }

      //upload files ------ start
      const images = [];
      const documents = [];

      if (files && files.length > 0) {
        const imagesFormdata = new FormData();
        const documentsFormdata = new FormData();

        for (const file of files) {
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
          const imageObject = new FileObjectNode('Image');
          imageObject['name'] = resImages.uploadedFiles[i]['name'];
          imageObject['url'] = resImages.uploadedFiles[i]['url'];
          imageObject['main'] = updateTypeDto['newImages'][i]['main'];
          imageObject['typeKey'] = node.get('children').properties['key'];
          const createdImageNode = await this.neo4jService.createNode(imageObject, [Neo4jLabelEnum.IMAGE]);
          images.push(createdImageNode);
        }

        // documents
        documentsFormdata.append('realmName', realm.toLowerCase());
        documentsFormdata.append('folderName', node.get('children').properties['key'] + '/documents');

        const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

        for (let i = 0; i < resDocuments.uploadedFiles.length; i++) {
          const documentObject = new FileObjectNode('Document');
          documentObject['name'] = resDocuments.uploadedFiles[i]['name'];
          documentObject['url'] = resDocuments.uploadedFiles[i]['url'];
          documentObject['type'] = updateTypeDto['newDocuments'][i]['type'];
          documentObject['typeKey'] = node.get('children').properties['key'];
          const createdDocumentNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
          documents.push(createdDocumentNode);
        }
      }

      delete updateTypeDto['images'];
      delete updateTypeDto['documents'];
      delete updateTypeDto['newImages'];
      delete updateTypeDto['newDocuments'];
      delete updateTypeDto['deleteFiles'];
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +_id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, isActive: true },
        [],
        updateTypeDto,
      );
      if (!updatedNode) {
        throw new FacilityStructureNotFountException(_id);
      }

      ////////////////////////  IMAGE_OF,DOCUMENT_OF relations  ///////////////////////////////////////
      if (files && files.length > 0) {
        // images
        for (const image of images) {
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
        for (const document of documents) {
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

      return updatedNode;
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
          throw new HttpException({ message: error.response.message, status: error.status }, 400);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.CANNOT_PROCESS_EXTERNAL_NODE) {
          throw new CannotProcessExternalNodes({ args: error.response.params });
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async delete(_id: string, header) {
    try {
      const { realm, authorization } = header;
      const typeNode = await this.neo4jService.findByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
      );
      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false, isActive: true },
        [Neo4jLabelEnum.TYPES],
        { realm, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      let deletedNode;
      let deletedVirtualNode;

      // external node can not be deleted
      if (typeNode.properties.externalNode && !header.isexternalrequest) {
        throw new HttpException(cannot_process_external_node({ no: node.get('children').identity.low }), 400);
      }

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [],
        { isDeleted: false, isActive: true },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (hasChildrenArray.length === 0) {
        const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false },
          1,
        );

        Object.keys(virtualNodes).forEach(async (element) => {
          deletedVirtualNode = await this.neo4jService.updateByIdAndFilter(
            +virtualNodes[element]['_fields'][1].identity.low,
            virtualNodes[element]['_fields'][1].labels,
            { isDeleted: false },
            [],
            { isDeleted: true },
          );
        });

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: typeNode.identity.low }),
        );

        //delete warrantyunit..etc relations in this database
        const categoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];
        const oldWarrantyDurationUnits = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.WARRANTY_DURATION_UNIT_BY,
        );
        const olDurationUnits = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.DURATION_UNIT_BY,
        );
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.CLASSIFIED_BY,
        );
        const oldTypeNodes = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.ASSET_TYPE_BY,
        );
        const oldTypeCategories = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.TYPE_CLASSIFIED_BY,
        );
        const oldBrandModels = await this.nodeRelationHandler.getOldCategories(
          typeNode.properties.key,
          typeNode.labels,
          RelationName.BRAND_BY,
        );
        categoriesArr.push(
          oldWarrantyDurationUnits,
          olDurationUnits,
          oldCategories,
          oldTypeNodes,
          oldTypeCategories,
          oldBrandModels,
        );
        relationArr.push(
          RelationName.WARRANTY_DURATION_UNIT_BY,
          RelationName.DURATION_UNIT_BY,
          RelationName.CLASSIFIED_BY,
          RelationName.ASSET_TYPE_BY,
          RelationName.TYPE_CLASSIFIED_BY,
          RelationName.BRAND_BY,
        );
        _root_idArr.push(
          { identifier: typeNode.identity.low, label: typeNode.labels },
          { identifier: typeNode.identity.low, label: typeNode.labels },
          { identifier: typeNode.identity.low, label: typeNode.labels },
          { identifier: typeNode.identity.low, label: typeNode.labels },
          { identifier: typeNode.identity.low, label: typeNode.labels },
          { identifier: typeNode.identity.low, label: typeNode.labels },
        );
        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        //////////////////////////////////////////////

        // deletedNode = await this.neo4jService.updateByIdAndFilter(+_id, {}, [], { isDeleted: true, isActive: false });
        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          { isDeleted: true, isActive: false },
        );
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      return deletedNode;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomAssetError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else if (code === 5001) {
        AssetNotFoundException(_id);
      } else if (error.response?.code == CustomAssetError.CANNOT_PROCESS_EXTERNAL_NODE) {
        throw new CannotProcessExternalNodes({ args: error.response.params });
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  // image getirildi
  async findOneByRealm(superSet, header, neo4jQuery: PaginationParams) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      neo4jQuery.orderByColumn;
      let child;
      if (superSet === TypeSuperSetEnum.ALL) {
        child = await this.findChildrensByIdAndFiltersWithPagination(
          typesNode[0].get('n').identity.low,
          [Neo4jLabelEnum.TYPES],
          { isDeleted: false },
          [],
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          neo4jQuery,
        );
      } else {
        child = await this.findChildrensByIdAndFiltersWithPagination(
          typesNode[0].get('n').identity.low,
          [Neo4jLabelEnum.TYPES],
          { isDeleted: false },
          [],
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          neo4jQuery,
        );
      }

      let childrenMap = await Promise.all(
        child.map(async (item) => {
          const itemChildren = item.get('children');
          itemChildren.properties['id'] = itemChildren.identity.low;
          itemChildren.properties['labels'] = itemChildren.labels;

          // put integration sap code to type node
          if (itemChildren.properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TYPE],
              { key: itemChildren.properties['key'] },
              [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_RELATION,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              itemChildren.properties['sap_code'] = wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }

          const measurementUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: itemChildren.properties['key'] },
            [Neo4jLabelEnum.MEASUREMENT_UNIT],
            { isDeleted: false, language: language },
            RelationName.MEASUREMENT_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (measurementUnitNode.length > 0) {
            itemChildren.properties['measurementUnit'] = measurementUnitNode[0]['_fields'][1].properties.name;
          }

          // Skip material query for GraphQL queries (optimized via batch loading)
          // For REST API, keep the material name appending logic
          if (!neo4jQuery['_skipMaterialQueries']) {
            const materialOfType = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TYPE],
              { isDeleted: false, key: itemChildren.properties['key'] },
              [],
              { isDeleted: false },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );
            if (materialOfType?.length > 0) {
              for (let j = 0; j < materialOfType?.length; j++) {
                const materialName =
                  materialOfType[j]?.get('children').labels?.includes(Neo4jLabelEnum.SPARE) ||
                  materialOfType[j]?.get('children').labels?.includes(Neo4jLabelEnum.RESOURCE)
                    ? materialOfType[j]?.get('children')?.properties?.name
                    : undefined;
                if (materialOfType) {
                  itemChildren.properties['name'] =
                    materialName != undefined
                      ? `${itemChildren.properties['name']} - (${materialName})`
                      : itemChildren.properties['name'];
                  j = materialOfType?.length;
                }
              }
            }
          }

          const brandModelNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: itemChildren.properties['key'] },
            [Neo4jLabelEnum.BRAND_MODEL],
            { isDeleted: false, language: language },
            RelationName.BRAND_BY,
            { isDeleted: false },
            1,
          );

          if (brandModelNode.length > 0) {
            itemChildren.properties['brandModel'] = brandModelNode[0]['_fields'][1].properties.name;
          }

          const imageNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: itemChildren.properties['key'] },
            [Neo4jLabelEnum.IMAGE],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (imageNodes.length > 0) {
            itemChildren.properties['images'] = imageNodes.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          }

          const documentNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: itemChildren.properties['key'] },
            [Neo4jLabelEnum.DOCUMENT],
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            1,
          );

          if (imageNodes.length > 0) {
            itemChildren.properties['documents'] = documentNodes.map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
          }

          // Skip haveSpare/haveResource queries for GraphQL queries (optimized via batch loading)
          // For REST API, keep the filtering logic
          if (itemChildren.properties.superSet === TypeSuperSetEnum.SPARE) {
            if (neo4jQuery['_skipMaterialQueries']) {
              // For GraphQL queries, always return (materials filtering happens in resolver)
              return itemChildren.properties;
            } else {
              // For REST API, check if type has spare materials
              const haveSpare = await this.neo4jService.findChildrensByIdAndFilters(
                itemChildren.identity.low,
                itemChildren.labels,
                { isDeleted: false },
                [Neo4jLabelEnum.SPARE],
                { isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
                1,
              );

              if (haveSpare?.length == 0 || neo4jQuery['withSpare'] == true || neo4jQuery['decision'] == true) {
                return itemChildren.properties;
              }
            }
          } else if (itemChildren.properties.superSet === TypeSuperSetEnum.RESOURCE) {
            if (neo4jQuery['_skipMaterialQueries']) {
              // For GraphQL queries, always return (materials filtering happens in resolver)
              return itemChildren.properties;
            } else {
              // For REST API, check if type has resource materials
              const haveResource = await this.neo4jService.findChildrensByIdAndFilters(
                itemChildren.identity.low,
                itemChildren.labels,
                { isDeleted: false },
                [Neo4jLabelEnum.RESOURCE],
                { isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
                1,
              );

              if (haveResource?.length == 0 || neo4jQuery['withSpare'] == true || neo4jQuery['decision'] == true) {
                //withResource anlamında
                return itemChildren.properties;
              }
            }
          } else {
            return itemChildren.properties;
          }
        }),
      );

      const children = childrenMap.filter((item) => item != null);

      const finalResponse = { ...typesNode[0].get('n').properties, children };
      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findChildrensByIdAndFiltersWithPagination(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    root_exculuded_labels: string[] = [''],
    children_labels: Array<string> = [],
    children_filters: object = {},
    children_exculuded_labels: string[] = [''],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    queryObject: queryObjectType,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException('required_fields_must_entered', 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(root_exculuded_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);
      let parameters = { root_id, ...queryObject };
      parameters.skip = this.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]->(m` +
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
      parameters = { ...parameters, ...children_filters, ...relation_filters, ...root_filters };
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

  async findOneByRealmTotalCount(superSet, header) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });

      let totalCount;
      if (superSet === TypeSuperSetEnum.ALL) {
        totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      } else {
        totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
        );
      }

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  // image çalışıyor
  async findWithSearchString(superSet, header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let children;
      if (superSet === TypeSuperSetEnum.ALL) {
        children = await this.searchStringRepository.searchByString(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          neo4jQuery,
          searchString,
        );
      } else {
        children = await this.searchStringRepository.searchByString(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          neo4jQuery,
          searchString,
        );
      }

      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          // put integration sap code to type node
          if (item.get('children').properties['externalNode']) {
            const wintegrationTypeVirtualNode = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.TYPE],
              { key: item.get('children').properties['key'] },
              [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              Neo4jLabelEnum.WD_RELATION,
              { isDeleted: false },
              1,
            );

            if (wintegrationTypeVirtualNode.length > 0) {
              item.get('children').properties['sap_code'] =
                wintegrationTypeVirtualNode[0]['_fields'][1].properties.name;
            }
          }

          const measurementUnitNode = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.MEASUREMENT_UNIT],
            { isDeleted: false, language: language },
            RelationName.MEASUREMENT_UNIT_BY,
            { isDeleted: false },
            1,
          );

          if (measurementUnitNode.length > 0) {
            item.get('children').properties['measurementUnit'] = measurementUnitNode[0]['_fields'][1].properties.name;
          }

          const imageNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.IMAGE],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (imageNodes.length > 0) {
            item.get('children').properties['images'] = imageNodes.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['images'] = [];
          }

          const documentNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.DOCUMENT],
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            1,
          );

          if (documentNodes.length > 0) {
            item.get('children').properties['documents'] = documentNodes.map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['documents'] = [];
          }

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringTotalCount(superSet, header, searchString: string) {
    try {
      const { realm } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      let totalCount;
      if (superSet === TypeSuperSetEnum.ALL) {
        totalCount = await this.searchStringRepository.searchByStringTotalCount(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          searchString,
        );
      } else {
        totalCount = await this.searchStringRepository.searchByStringTotalCount(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          searchString,
        );
      }

      return { totalCount };
    } catch (error) {}
  }
  // image çalışıyor
  async findWithSearchStringByColumn(
    superSet,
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

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      function converter(text: string) {
        const charMap = {
          Ç: 'C',
          Ö: 'O',
          Ş: 'S',
          İ: 'I',
          I: 'i',
          Ü: 'U',
          Ğ: 'G',
          ç: 'c',
          ö: 'o',
          ş: 's',
          ı: 'i',
          ü: 'u',
          ğ: 'g',
        };

        let str_array = text.split('');

        for (let i = 0, len = str_array.length; i < len; i++) {
          str_array[i] = charMap[str_array[i]] || str_array[i];
        }

        let str = str_array.join('');

        let clearStr = str.replace(/[çöşüğı]/gi, '');

        return clearStr;
      }
      if (searchColumn === 'sap_code') {
        const { records: matchNodes } = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF]->(n{isDeleted:false,externalNode:true}) match(n:Type)-[:WD_RELATION]-(m:Virtual:Type{isDeleted:false}) match(m) WHERE m.name ${searchType} '${converter(
            searchString,
          )}' return n,m skip ${neo4jQuery.skip * 2} limit ${neo4jQuery.limit * 2}`,
        );
        const addedTypeIds = [];
        const children = matchNodes
          .map((item) => {
            if (addedTypeIds.includes(item.get('n').identity.low)) {
              return null;
            }
            item.get('n').properties['id'] = item.get('n').identity.low;
            addedTypeIds.push(item.get('n').identity.low);
            item.get('n').properties['sap_code'] = item.get('m').properties.name;
            return item.get('n').properties;
          })
          .filter((item) => item !== null);

        const finalResponse = { ...typesNode[0].get('n').properties, children };

        return finalResponse;
      }
      let matchedNodes;
      if (superSet === TypeSuperSetEnum.ALL) {
        matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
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
      } else {
        matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          neo4jQuery,
          searchColumn,
          searchString,
          searchType,
        );
      }

      let children = await Promise.all(
        matchedNodes.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          const imageNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.IMAGE],
            { isDeleted: false },
            RelationName.IMAGE_OF,
            { isDeleted: false },
            1,
          );

          if (imageNodes.length > 0) {
            item.get('children').properties['images'] = imageNodes.map((image) => {
              image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
              return image['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['images'] = [];
          }

          const documentNodes = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE],
            { key: item.get('children').properties['key'] },
            [Neo4jLabelEnum.DOCUMENT],
            { isDeleted: false },
            RelationName.DOCUMENT_OF,
            { isDeleted: false },
            1,
          );

          if (documentNodes.length > 0) {
            item.get('children').properties['documents'] = documentNodes.map((document) => {
              document['_fields'][1]['properties']['id'] = document['_fields'][1]['identity'].low;
              return document['_fields'][1]['properties'];
            });
          } else {
            item.get('children').properties['documents'] = [];
          }

          if (item.get('children').properties.superSet === TypeSuperSetEnum.SPARE) {
            const haveSpare = await this.neo4jService.findChildrensByIdAndFilters(
              item.get('children').identity.low,
              item.get('children').labels,
              { isDeleted: false },
              [Neo4jLabelEnum.SPARE],
              { isDeleted: false },
              RelationName.PARENT_OF,
              { isDeleted: false },
              1,
            );

            if (haveSpare?.length == 0 || neo4jQuery['withSpare'] == true || neo4jQuery['decision'] == true) {
              return item.get('children').properties;
            }
          } else {
            return item.get('children').properties;
          }
        }),
      );
      children = children.filter((item) => item != null);
      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnTotalCount(
    superSet,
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

      if (searchColumn === 'sap_code') {
        const wintegrationTypeVirtualNodeS = await this.neo4jService.read(
          `match(a:Types{realm:'${realm}',isDeleted:false})-[:PARENT_OF]->(n{isDeleted:false,externalNode:true}) match(n:Type)-[:WD_RELATION]-(m:Virtual:Type{isDeleted:false}) match(m) WHERE m.name ${searchType} '${searchString}' return m`,
        );

        return { totalCount: wintegrationTypeVirtualNodeS.records.length };
      }
      let totalCount;
      if (superSet === TypeSuperSetEnum.ALL) {
        totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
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
      } else {
        totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          'PARENT_OF',
          { isDeleted: false },
          '',
          searchColumn,
          searchString,
          searchType,
        );
      }
      return { totalCount };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let matchedNodes;
      if (superSet === TypeSuperSetEnum.ALL) {
        matchedNodes = await this.searchStringRepository.searchByString(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          paginationParam,
          searchString,
        );
      } else {
        matchedNodes = await this.searchStringRepository.searchByString(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false, superSet },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          '',
          paginationParam,
          searchString,
        );
      }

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

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    superSet,
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const typesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        realm,
        isDeleted: false,
      });
      if (!typesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let matchedNodes;
      if (superSet === TypeSuperSetEnum.ALL) {
        matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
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
      } else {
        matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
          typesNode[0].get('n').identity.low,
          typesNode[0].get('n').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          'PARENT_OF',
          { isDeleted: false, superSet },
          '',
          paginationParam,
          searchColumn,
          searchString,
          searchType,
        );
      }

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

      const finalResponse = { ...typesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getTypesExcel(res, body: ExportExcelDtoForType, header: UserInformationInterface) {
    try {
      await this.neo4jExcelService.getTypesExcel(res, body, header);
    } catch (error) {
      if (error.response?.code == CustomClassificationError.THERE_IS_NO_TYPE) {
        there_is_no_type_object(error.response.name);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addTypeWithCobie(file: Express.Multer.File, header: MainHeaderInterfaceWithToken) {
    const { realm, authorization } = header;
    const trId = this.neo4jExcelService.keyGenerate();
    let currentRow = 0;

    try {
      const data = [];
      const buffer = new Uint8Array(file.buffer);
      const workbook = new exceljs.Workbook();

      await workbook.xlsx.load(buffer).then(function async(book) {
        const firstSheet = book.getWorksheet(7);
        firstSheet.eachRow({ includeEmpty: false }, function (row) {
          data.push(row.values);
        });
      });
      //data.length
      for (let i = 1; i < data.length; i++) {
        currentRow = i + 1;

        const typeAlreadyExist = await this.neo4jService.findChildrensByLabelsAndFilters(
          ['Types'],
          { realm },
          ['Type'],
          { name: data[i][1], isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        if (typeAlreadyExist.length == 0) {
          const [code, ...rest] = await data[i][4].split(new RegExp(/:\s{1}/g));
          const [codeType, ...restTc] = await data[i][5].split(new RegExp(/:\s{1}/g));
          const [codeBrandModel, ...restBm] = await data[i][6].split(new RegExp(/:\s{1}/g));
          const [codeMeasurementUnit, ...restMu] = await data[i][38].split(new RegExp(/:\s{1}/g));

          const { createdCypher, createdRelationCypher } = await this.neo4jExcelService.createCypherForClassification(
            realm,
            'OmniClass23',
            code,
            't',
            'cc',
            'c',
            RelationName.CLASSIFIED_BY,
          );
          const { createdCypher: createdCypher2, createdRelationCypher: createdRelationCypher2 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'AssetType',
              data[i][8],
              't',
              'jj',
              'j',
              RelationName.ASSET_TYPE_BY,
            );
          const { createdCypher: createdCypher3, createdRelationCypher: createdRelationCypher3 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'DurationUnit',
              data[i][15],
              't',
              'zz',
              'z',
              RelationName.WARRANTY_DURATION_UNIT_BY,
            );
          const { createdCypher: createdCypher5, createdRelationCypher: createdRelationCypher5 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'TypeClassification',
              codeType,
              't',
              'tcc',
              'tc',
              RelationName.TYPE_CLASSIFIED_BY,
            );
          const { createdCypher: createdCypher4, createdRelationCypher: createdRelationCypher4 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'BrandModel',
              codeBrandModel,
              't',
              'bb',
              'b',
              RelationName.BRAND_BY,
            );
          const { createdCypher: createdCypher6, createdRelationCypher: createdRelationCypher6 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'DurationUnit',
              data[i][21],
              't',
              'kk',
              'k',
              RelationName.DURATION_UNIT_BY,
            );

          const { createdCypher: createdCypher7, createdRelationCypher: createdRelationCypher7 } =
            await this.neo4jExcelService.createCypherForClassification(
              realm,
              'MeasurementUnit',
              codeMeasurementUnit,
              't',
              'muu',
              'mu',
              RelationName.MEASUREMENT_UNIT_BY,
            );

          const emailDatas = await this.neo4jExcelService.getValueFromRichText([
            data[i][2],
            data[i][9],
            data[i][11],
            data[i][13],
          ]);

          const endPoints = [
            `${process.env.CONTACT_URL_FOR_DATA}/${emailDatas[0]}`,
            `${process.env.CONTACT_URL_FOR_DATA}/${emailDatas[1]}`,
            `${process.env.CONTACT_URL_FOR_DATA}/${emailDatas[2]}`,
            `${process.env.CONTACT_URL_FOR_DATA}/${emailDatas[3]}`,
          ];

          const config = {
            headers: {
              'content-type': 'application/json',
              Authorization: authorization,
              realm,
            },
          };

          const retrieveAllProps = await Promise.all(endPoints.map((endpoint) => axios.get(endpoint, config))).then(
            axios.spread((...allData) => allData.map((v) => v.data)),
          );

          const cypher = `MATCH (tt:Types {realm:"${realm}"}) ${createdCypher} ${createdCypher2} ${createdCypher3} ${createdCypher4} ${createdCypher5} ${createdCypher6} ${createdCypher7}\
           MERGE (t: Type {trId:"${trId}",name:"${data[i][1]}",createdAt:"${data[i][3]}", description:"${
            data[i][7]
          }",modelNo:"${data[i][10]}",warrantyDurationParts:${data[i][12]}.0,warrantyDurationLabor:${+data[i][14]}.0,\
           externalSystem:"${data[i][14]}",externalObject:"${data[i][17]}",externalIdentifier:"${
            data[i][18]
          }",replacementCost:"${data[i][19]}",expectedLife:"${data[i][20]}",warrantyDescription:"${data[i][22]}", \
           nominalLength:"${data[i][23]}",nominalWidth:"${data[i][24]}",nominalHeight:"${
            data[i][25]
          }",modelReference:"${data[i][26]}",shape:"${data[i][27]}",size:"${data[i][28]}",color:"${data[i][29]}", \ 
           finish:"${data[i][30]}",grade:"${data[i][31]}",material:"${data[i][32]}",constituents:"${
            data[i][33]
          }",features:"${data[i][34]}",accessibilityPerformance:"${data[i][35]}",codePerformance:"${data[i][36]}", \
           sustainabilityPerformance:"${data[i][37]}",superSet:"${
            data[i][39]
          }",className:"Type", canDelete:true, isActive:true, isDeleted:false, images:"",documents:"",key:apoc.create.uuid()}) \
           SET t+={id:Id(t)}
           MERGE (cb :Contact :Virtual {trId:"${trId}",type:"createdBy",canDelete:true,createdAt:"${moment().format(
            'YYYY-MM-DD HH:mm:ss',
          )}",isDeleted:false,key:apoc.create.uuid(),referenceId:"${
            retrieveAllProps[0].id
          }",referenceLabel:"Contact",url:"${process.env.CONTACT_URL}/${retrieveAllProps[0].id}",urlType:"GET"}) \
           MERGE (mb :Contact :Virtual {trId:"${trId}",type:"manufacturer",canDelete:true,createdAt:"${moment().format(
            'YYYY-MM-DD HH:mm:ss',
          )}",isDeleted:false,key:apoc.create.uuid(),referenceId:"${
            retrieveAllProps[1].id
          }",referenceLabel:"Contact",url:"${process.env.CONTACT_URL}/${retrieveAllProps[1].id}",urlType:"GET"}) \
           MERGE (gp :Contact :Virtual {trId:"${trId}",type:"warrantyGuarantorParts",canDelete:true,createdAt:"${moment().format(
            'YYYY-MM-DD HH:mm:ss',
          )}",isDeleted:false,key:apoc.create.uuid(),referenceId:"${
            retrieveAllProps[2].id
          }",referenceLabel:"Contact",url:"${process.env.CONTACT_URL}/${retrieveAllProps[2].id}",urlType:"GET"}) \
           MERGE (gl :Contact :Virtual {trId:"${trId}",type:"warrantyGuarantorLabor",canDelete:true,createdAt:"${moment().format(
            'YYYY-MM-DD HH:mm:ss',
          )}",isDeleted:false,key:apoc.create.uuid(),referenceId:"${
            retrieveAllProps[3].id
          }",referenceLabel:"Contact",url:"${process.env.CONTACT_URL}/${retrieveAllProps[3].id}",urlType:"GET"}) \
           MERGE (tt)-[:PARENT_OF {isDeleted:false}]->(t) \
           ${createdRelationCypher} ${createdRelationCypher2} ${createdRelationCypher3} ${createdRelationCypher4}  ${createdRelationCypher5} ${createdRelationCypher6} ${createdRelationCypher7} \
           MERGE (t)-[:CREATED_BY {isDeleted:false}]->(cb) MERGE (t)-[:HAS_VIRTUAL_RELATION {isDeleted:false}]->(cb) \
           MERGE (t)-[:MANUFACTURED_BY {isDeleted:false}]->(mb) MERGE (t)-[:HAS_VIRTUAL_RELATION {isDeleted:false}]->(mb) \
           MERGE (t)-[:WARRANTY_GUARANTOR_PARTS_BY {isDeleted:false}]->(gp) MERGE (t)-[:HAS_VIRTUAL_RELATION {isDeleted:false}]->(gp) \
           MERGE (t)-[:WARRANTY_GUARANTOR_LABOR_BY {isDeleted:false}]->(gl) MERGE (t)-[:HAS_VIRTUAL_RELATION {isDeleted:false}]->(gl)`;

          const data3 = await this.neo4jService.write(cypher);

          ////// creating virtual nodes for contact node

          const readCypher = `MATCH (n:Types {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(t: Type {name:"${data[i][1]}",isDeleted:false}) return t`;
          const returnData = await this.neo4jService.read(readCypher);
          const typeId1 = returnData.records[0]['_fields'][0].identity.low;
          const typeLabel1 = returnData.records[0]['_fields'][0].labels;

          const readCypher1 = `MATCH (n:Type)-[:CREATED_BY {isDeleted:false}]->(b) where id(n) = ${typeId1} return b`;
          const returnData1 = await this.neo4jService.read(readCypher1);
          const createdByReferenceId = returnData1.records[0]['_fields'][0].properties.referenceId;

          const typeUrl1 = `${process.env.TYPE_URL}/${typeId1}`;

          const createdByKafkaObject: CreateKafkaObject = {
            parentId: createdByReferenceId,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: typeId1,
            referenceLabel: typeLabel1,
            url: typeUrl1,
            relationName: RelationName.CREATED_BY,
            virtualNodeLabels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };
          await this.kafkaService.producerSendMessage('createContactRelation', JSON.stringify(createdByKafkaObject));

          ////////////////////////

          const readCypher2 = `MATCH (n:Types {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(t:Type  {name:"${data[i][1]}",isDeleted:false}) return t`;
          const returnData2 = await this.neo4jService.read(readCypher2);
          const typeId2 = returnData2.records[0]['_fields'][0].identity.low;
          const typeLabel2 = returnData2.records[0]['_fields'][0].labels;

          const readCypher21 = `MATCH (n:Type)-[:MANUFACTURED_BY {isDeleted:false}]->(b) where id(n)=${typeId2}  return b`;
          const returnData21 = await this.neo4jService.read(readCypher21);
          const manufucturedByReferenceId = returnData21.records[0]['_fields'][0].properties.referenceId;

          const typeUrl2 = `${process.env.TYPE_URL}/${typeId2}`;

          const manufacturerKafkaObject: CreateKafkaObject = {
            parentId: manufucturedByReferenceId,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: typeId2,
            referenceLabel: typeLabel2,
            url: typeUrl2,
            relationName: RelationName.MANUFACTURED_BY,
            virtualNodeLabels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };

          await this.kafkaService.producerSendMessage('createContactRelation', JSON.stringify(manufacturerKafkaObject));

          const readCypher3 = `MATCH (n:Types {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(t: Type  {name:"${data[i][1]}",isDeleted:false}) return t`;
          const returnData3 = await this.neo4jService.read(readCypher3);
          const typeId3 = returnData3.records[0]['_fields'][0].identity.low;
          const typeLabel3 = returnData3.records[0]['_fields'][0].labels;

          const readCypher22 = `MATCH (n:Type)-[:WARRANTY_GUARANTOR_PARTS_BY {isDeleted:false}]->(b) where id(n)=${typeId3}  return b`;
          const returnData22 = await this.neo4jService.read(readCypher22);
          const guarantorPartReferenceId = returnData22.records[0]['_fields'][0].properties.referenceId;

          const typeUrl3 = `${process.env.TYPE_URL}/${typeId3}`;

          const warrantyGuarantorPartsKafkaObject: CreateKafkaObject = {
            parentId: guarantorPartReferenceId,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: typeId3,
            referenceLabel: typeLabel3,
            url: typeUrl3,
            relationName: RelationName.WARRANTY_GUARANTOR_PARTS,
            virtualNodeLabels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };

          await this.kafkaService.producerSendMessage(
            'createContactRelation',
            JSON.stringify(warrantyGuarantorPartsKafkaObject),
          );

          ////////////////////////////////////////////////////////////////

          const readCypher4 = `MATCH (n:Types {realm:"${realm}"})-[:PARENT_OF {isDeleted:false}]->(t:Type  {name:"${data[i][1]}",isDeleted:false}) return t`;
          const returnData4 = await this.neo4jService.read(readCypher4);
          const typeId4 = returnData4.records[0]['_fields'][0].identity.low;
          const typeLabel4 = returnData4.records[0]['_fields'][0].labels;

          const readCypher32 = `MATCH (n:Type)-[:WARRANTY_GUARANTOR_LABOR_BY {isDeleted:false}]->(b) where id(n)=${typeId4} return b`;
          const returnData32 = await this.neo4jService.read(readCypher32);
          const guarantorLaborReferenceId = returnData32.records[0]['_fields'][0].properties.referenceId;

          const typeUrl4 = `${process.env.TYPE_URL}/${typeId4}`;

          const warrantyGuarantorLaborKafkaObject: CreateKafkaObject = {
            parentId: guarantorLaborReferenceId,
            parentLabel: [Neo4jLabelEnum.CONTACT],
            referenceId: typeId4,
            referenceLabel: typeLabel4,
            url: typeUrl4,
            relationName: RelationName.WARRANTY_GUARANTOR_LABOR,
            virtualNodeLabels: [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            virtualPropertyFieldForTargetDatabase: '',
            name: '',
            trId,
          };

          await this.kafkaService.producerSendMessage(
            'createContactRelation',
            JSON.stringify(warrantyGuarantorLaborKafkaObject),
          );
        } else {
          throw new HttpException(type_already_exists_object(data[i][1]), 400);
        }
      }
    } catch (error) {
      await this.kafkaService.producerSendMessage(
        'deleteNodesWithTransactionId',
        JSON.stringify({ transactionId: trId }),
      );

      if (error.response?.code == CustomClassificationError.TYPE_ALREADY_EXISTS) {
        type_already_exists(error.response?.name, currentRow);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  // image çalışıyor
  async findAllTypes(header: MainHeaderInterface) {
    const { realm } = header;
    try {
      const allTypes = await this.neo4jService.findChildrensByLabelsAsTreeOneLevel(
        [Neo4jLabelEnum.TYPES],
        { realm },
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
      );

      for (let index = 0; index < allTypes['parent_of'].length; index++) {
        const images = await this.neo4jService.findChildrensByIdAndFilters(
          allTypes['parent_of'][index]?.id,
          [Neo4jLabelEnum.TYPE],
          { isDeleted: false },
          [],
          { isDeleted: false },
          RelationName.IMAGE_OF,
          { isDeleted: false },
          1,
        );

        if (images && images.length > 0) {
          allTypes['parent_of'][index]['images'] = images.map((image) => {
            image['_fields'][1]['properties']['id'] = image['_fields'][1]['identity'].low;
            return image['_fields'][1]['properties'];
          });
        }
      }
      return allTypes['parent_of'];
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findAllComponentByTypeId(header: MainHeaderInterface, typeId: string) {
    try {
      const { realm } = header;

      const isTypeExists = await this.neo4jService.findByIdAndFilters(+typeId, [Neo4jLabelEnum.TYPE], {
        isDeleted: false,
      });

      if (!isTypeExists) {
        throw new HttpException({}, 404);
      }

      const components = await this.neo4jService.findChildrensByIdAndFilters(
        +typeId,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.COMPONENT],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const result = await components.map((item) => item['_fields'][1].properties);

      return result;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async multipleGet(data: TypeGetDto, header) {
    try {
      const { typeGetArray } = data;
      const typeArray = [];
      for (let index = 0; index < typeGetArray.length; index++) {
        const type = await this.findOneNodeById(typeGetArray[index].id, header);

        typeArray.push(type);
      }
      return typeArray;
    } catch (error) {
      const id = error.response?.args?.id;
      if (error.status == 404) {
        throw new AssetNotFoundException(id);
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async getExternalNodeById(id: string, header) {
    try {
      const { realm, authorization } = header;

      const typeNode = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.TYPE], {
        isDeleted: false,
      });

      if (!typeNode) {
        throw new HttpException({}, 404);
      }

      const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.TYPE],
        { isDeleted: false },
        [Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.WD_RELATION,
        { isDeleted: false },
        1,
      );

      if (virtualNodes.length > 0) {
        const referenceId = virtualNodes[0]['_fields'][1].properties.referenceId.toString();
        const superSet = virtualNodes[0]['_fields'][0].properties.superSet;

        const wintegrationTypeNode = await this.httpService.post(
          this.configService.get('WINTEGRATION_SAP_URL') + '/types/identifier',
          { id: referenceId, superSet },
          { authorization },
        );

        const wintegrationTypeNodeProperties = wintegrationTypeNode.properties;
        delete wintegrationTypeNodeProperties.canDelete;
        delete wintegrationTypeNodeProperties.canDisplay;
        delete wintegrationTypeNodeProperties.className;
        delete wintegrationTypeNodeProperties.createdAt;
        delete wintegrationTypeNodeProperties.externalNode;
        delete wintegrationTypeNodeProperties.isActive;
        delete wintegrationTypeNodeProperties.isDeleted;
        delete wintegrationTypeNodeProperties.key;
        delete wintegrationTypeNodeProperties.trId;
        delete wintegrationTypeNodeProperties.updatedAt;
        delete wintegrationTypeNodeProperties.das;

        return { ...wintegrationTypeNode, properties: wintegrationTypeNodeProperties };
      } else {
        throw new HttpException({ message: 'external node not found' }, 404);
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getVirtualNodeForWintegration(data: VirtualNodeDto, header) {
    try {
      const { id, label } = data;
      const node = await this.neo4jService.findByIdAndFilters(+id, [label], { isDeleted: false });

      if (!node) {
        throw new HttpException({}, 404);
      }

      const findVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        node.identity.low,
        node.labels,
        {},
        [label, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.HAS_VIRTUAL_RELATION,
        { isDeleted: false },
        1,
      );
      if (!findVirtualNode.length) {
        throw new HttpException(node_not_found({ node1: '' }), 404);
      }

      return findVirtualNode[0].get('children');
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomTreeError.NODE_NOT_FOUND) {
        throw new AssetNotFoundException('');
      } else {
        throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
      }
    }
  }

  async uploadFiles(formData: any, authorization: any) {
    try {
      const res = await this.httpService.post(await this.configService.get('MINIO_URL'), formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async typeExample(createTypesDto: CreateTypesDto, header) {
    try {
      const { realm, authorization, language } = header;

      if (!Object.values(SuperSet)?.includes(createTypesDto.superSet)) {
        throw new HttpException('Super set is undefined or wrong ', 400);
      }

      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.TYPES], {
        isDeleted: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      if (!createTypesDto['measurementUnit'] || createTypesDto['measurementUnit'].length == 0) {
        throw new HttpException(invalid_measurement_unit_classification(), 400);
      }

      const assetTypesLabel = 'AssetType' + '_' + language;

      const assetTypes = await this.neo4jService.findChildrensByLabelsAndFilters(
        [assetTypesLabel],
        { realm, isDeleted: false },
        [],
        { code: createTypesDto.assetType, isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (assetTypes.length === 0) {
        throw new HttpException(invalid_classification(), 400);
      }

      //check if manufacturer exist
      const manufacturer = await this.httpService.get(`${process.env.CONTACT_URL}/${createTypesDto.manufacturer}`, {
        authorization,
      });

      if (!createTypesDto.name || createTypesDto.name.trim() === '') {
        const categoryData = await this.neo4jService.findByLabelAndFilters(['TypeClassification'], {
          language,
          code: createTypesDto.typeCategory,
          realm: 'Signum',
          isDeleted: false,
        });

        createTypesDto['name'] =
          manufacturer.properties.company +
          ' ' +
          createTypesDto.modelNo +
          ' ' +
          categoryData[0].get('n').properties.name;
      }

      const type = new Type();
      const typeObject = assignDtoPropToEntity(type, createTypesDto);

      delete typeObject['manufacturer'];
      delete typeObject['createdBy'];
      delete typeObject['warrantyGuarantorParts'];
      delete typeObject['warrantyGuarantorLabor'];

      delete typeObject['assetType'];
      delete typeObject['warrantyDurationUnit'];
      delete typeObject['durationUnit'];
      delete typeObject['category'];

      delete typeObject['typeCategory'];
      delete typeObject['brandModel'];
      delete typeObject['measurementUnit'];

      const finalObjectArray = avaiableCreateVirtualPropsGetter(createTypesDto, createKafkaTopicArray, virtualProps);

      for (let index = 0; index < finalObjectArray.length; index++) {
        const url =
          (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;

        const contact = await this.httpService.get(url, { authorization });
      }

      const typeNode = await this.neo4jService.createNode(typeObject, [Neo4jLabelEnum.TYPE]);

      typeNode['properties']['id'] = typeNode['identity'].low;

      await this.neo4jService.updateByIdAndFilter(
        typeNode['identity'].low,
        [typeNode['labels'][0]],
        { isDeleted: false },
        [],
        {
          id: typeNode['identity'].low,
        },
      );
      const result = { id: typeNode['identity'].low, labels: typeNode['labels'], properties: typeNode['properties'] };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootNode[0].get('n').identity.low,
        rootNode[0].get('n').labels,
        { isDeleted: false },
        result['id'],
        result.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const typeUrl = `${process.env.TYPE_URL}/${typeNode.identity.low}`;

      await this.virtualNodeHandler.createVirtualNode(
        { id: typeNode.identity.low.toString(), label: typeNode.labels, trId: createTypesDto.trId },
        typeUrl,
        finalObjectArray,
        header,
      );

      /////////////////////////////////// create classified_by  relations for duration unit, warranty duration unit, asset type, category ////////////

      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];
      const newAssetTypes = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['assetType']);
      const newWarrantyDurationUnits = await this.nodeRelationHandler.getNewCategories(
        realm,
        createTypesDto['warrantyDurationUnit'],
      );
      const newDurationUnits = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['durationUnit']);
      const newCategories = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['category']);

      const newTypeCategories = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['typeCategory']);
      const newBrandModels = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['brandModel']);

      const newUnit = await this.nodeRelationHandler.getNewCategories(realm, createTypesDto['measurementUnit']);

      newCategoriesArr.push(newAssetTypes);
      newCategoriesArr.push(newWarrantyDurationUnits);
      newCategoriesArr.push(newDurationUnits);
      newCategoriesArr.push(newCategories);

      newCategoriesArr.push(newTypeCategories);
      newCategoriesArr.push(newBrandModels);
      newCategoriesArr.push(newUnit);

      relationArr.push(
        RelationName.ASSET_TYPE_BY,
        RelationName.WARRANTY_DURATION_UNIT_BY,
        RelationName.DURATION_UNIT_BY,
        RelationName.CLASSIFIED_BY,
        RelationName.TYPE_CLASSIFIED_BY,
        RelationName.BRAND_BY,
        RelationName.MEASUREMENT_UNIT_BY,
      );
      _root_idArr.push(
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
        { identifier: typeNode.identity.low, label: typeNode.labels },
      );
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomAssetError.INVALID_MEASUREMENT_UNIT_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
