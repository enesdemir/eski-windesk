import { forwardRef, HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { CustomTreeError } from 'src/common/const/custom.error.enum';

import {
  ContactNotFoundException,
  FacilityStructureNotFountException,
} from 'src/common/notFoundExceptions/not.found.exception';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  createDynamicCyperObject,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j/dist';
import { Neo4jExcelService } from 'sgnm-neo4j-excel/dist';

import { RelationName } from 'src/common/const/relation.name.enum';
import { CustomIfmCommonError } from 'src/common/const/custom-ifmcommon.error.enum';

import { WareHouseInterface } from 'src/common/interface/modules.with.pagination.interface';
import { PaginationParams, SearchPaginationParams, SearchPaginationParamsDto } from 'src/common/dto/pagination.query';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import {
  CANT_DELETE_NODE,
  HAS_CHILDREN_ERROR,
  NODE_NOT_FOUND,
  node_not_found,
} from 'src/common/const/custom.error.object';
import { CreateWareHouseDto } from '../dto/create-warehouse.dto';
// import { CreateWareHouseInput } from '../dto/warehouse.inputs.dto';
import { WareHouse } from '../entities/warehouse.entity';
import {
  RollBackDeliveredOfResourceDto,
  RollBackDeliveredOfSpareDto,
  UpdateWareHouseDto,
  UpdateWareHouseMaterialDto,
  UpdateWareHouseReservedDeliveredMaterialDto1,
  UpdateWareHouseReservedDeliveredMaterialDto1ForResource,
} from '../dto/update-warehouse.dto';
import { FacilityPropsDto } from '../dto/create.relation.dto';
import {
  userCreateKafkaTopicArray,
  userUpdateKafkaTopicArray,
  userVirtualProps,
} from 'src/common/const/virtual.node.properties';
import {
  avaiableCreateVirtualPropsGetter,
  avaiableUpdateVirtualPropsGetter,
} from 'src/common/func/virtual.node.props.functions';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { CustomWareHouseError } from 'src/common/const/custom.warehouse.enum';
import {
  WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR,
  WAREHOUSE_NOT_FOUND,
  end_hour_is_not_valid_format,
  end_hour_is_not_valid_format_object,
  location_does_not_exist,
  main_node_not_found,
  main_node_not_found_object,
  start_hour_is_not_valid_format,
  start_hour_is_not_valid_format_object,
  wareHouse_already_exists_error,
  wareHouse_already_exists_error_object,
  wareHouse_has_no_material,
  wareHouse_has_no_material_object,
  wareHouse_not_found,
  wareHouse_not_found_object,
} from 'src/common/const/custom.warehouse.error';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SuperSetEnum, WareHouseGetByLabelDto, WareHouseGetDto } from '../dto/get-multiple-warehouse.dto';
import { identity } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { DeleteNodeArgs, GetRelatedNodesArgs, RelatedNodesData } from '../types/warehouse.respository';
import * as moment from 'moment';
import { Message, UpdateWareHouseInput } from 'src/graphql/gql-types';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { HttpHealthIndicator } from '@nestjs/terminus';
import { CreateKafkaObjectWithTrId } from 'src/common/const/kafka.object.type';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { WareHouseModelClass } from '../model/wareHouse.model';
import { OgmService } from 'src/ogm/ogm.service';

@Injectable()
export class WareHouseRepository extends WareHouseModelClass implements WareHouseInterface<any> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly virtualNodeCreator: VirtualNodeCreator,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly kafkaService: NestKafkaService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async getRelatedNodes({
    sourceNodeId,
    sourceNodeLabels,
    targetNodeLabels,
    relationLabel,
    isReverseQuery,
    isSourceNodeIdAReference,
  }: GetRelatedNodesArgs): Promise<RelatedNodesData[]> {
    try {
      let queryRecords;

      //query by id if id is node id
      if (!isSourceNodeIdAReference)
        queryRecords = await this.neo4jService.findChildrensByIdAndFilters(
          +sourceNodeId,
          sourceNodeLabels,
          { isDeleted: false },
          targetNodeLabels,
          { isDeleted: false },
          relationLabel,
          {},
          '',
          isReverseQuery,
        );
      //query by label if id does not exist
      else {
        queryRecords = await this.neo4jService.findChildrensByLabelsAndFilters(
          sourceNodeLabels,
          { isDeleted: false, referenceId: sourceNodeId },
          targetNodeLabels,
          { isDeleted: false },
          relationLabel,
          {},
          '',
          isReverseQuery,
        );
      }

      return queryRecords
        .map((record) => ({ node: record.get('children'), relationships: record.get('relation') }))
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
    } catch (e) {
      throw e;
    }
  }

  async getAllWareHouseNodesByRealm(headers): Promise<any> {
    try {
      const { authorization } = headers;
      const { realm, language } = headers;
      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        realm,
        isDeleted: false,
      });

      if (!wareHousesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const wareHouseChildren = await this.neo4jService.findChildrensByIdAndFilters(
        wareHousesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      return wareHouseChildren
        .map((rec) => rec.get('children'))
        .map(({ identity, ...node }) => ({
          ...node,
          properties: {
            ...node.properties,
            tag: node.properties.tag.length > 0 ? node.properties.tag : [],
          },
          id: identity.low,
        }));
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findAllWareHouses(header) {
    try {
      const { language, realm } = header;

      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        isDeleted: false,
        realm,
      });
      const allWareHouses = await this.neo4jService.findChildrensByIdAndFilters(
        wareHousesNode[0].get('n').identity.low,
        wareHousesNode[0].get('n').labels,
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      return allWareHouses;
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
        wareHouse_not_found();
      } else if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new ContactNotFoundException(error.response?.params['warehouse']);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findOneNodeById(id: string, header) {
    try {
      const { language, realm, authorization } = header;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(+id, [Neo4jLabelEnum.WAREHOUSE], {
        isDeleted: false,
      });

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      const materials = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode.identity.low,
        [Neo4jLabelEnum.WAREHOUSE],
        {},
        [Neo4jLabelEnum.SPARE],
        {},
        RelationName.STORED_IN,
        {},
        '',
      );
      const materialsMapped = materials
        .map((record) => ({ data: record.get('children'), relation: record.get('relation') }))
        .map(({ data, relation }) => {
          let amount = 0.0;
          const { identity, ...node } = data;
          const storedRel = relation.find((rel) => rel.type === 'STORED_IN');
          console.log(storedRel);
          amount = storedRel.properties.amount ?? 0.0;
          return {
            ...node,
            id: identity.low,
            properties: {
              ...node.properties,
              tag: node.properties.tag?.length > 0 ? node.properties.tag : [],
              count: amount ?? 0.0,
            },
          };
        });

      const sparesUsers = await this.neo4jService.findChildrensByIdAndFiltersWithChildrenOfChildrens3Criteria(
        wareHouseNode['identity'].low,
        wareHouseNode['labels'],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
        [Neo4jLabelEnum.SPARE],
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.CONTACT],
        { isDeleted: false },
        [],
        RelationName.SUPPLIER_OF,
        { isDeleted: false },
        1,
        false,
      );
      if (sparesUsers?.length > 0) {
        const sparesFull = sparesUsers.map((spareUser) => {
          spareUser.get('parent').properties.id = spareUser.get('parent').identity.low;
          spareUser.get('parent').properties.labels = spareUser.get('parent').labels;
          spareUser.get('children').properties.id = spareUser.get('children').identity.low;
          spareUser.get('children').properties.labels = spareUser.get('children').labels;
          spareUser.get('children_children').properties.id = spareUser.get('children_children').identity.low;
          spareUser.get('children_children').properties.labels = spareUser.get('children_children').labels;
          return {
            wareHouse: spareUser.get('parent').properties,
            spare: spareUser.get('children').properties,
            contact: spareUser.get('children_children').properties,
          };
        });
        wareHouseNode['properties']['spares'] = sparesFull;
      }

      const spares = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      const result = {
        id: wareHouseNode.identity.low,
        labels: wareHouseNode.labels,
        properties: {
          ...wareHouseNode.properties,
          tag: wareHouseNode.properties.tag.length > 0 ? wareHouseNode.properties.tag : [],
        },
        materials: materialsMapped,
        spares: spares,
      };
      return result;
    } catch (error) {
      const code = error.response?.code;
      if (code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
        wareHouse_not_found();
      } else if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new ContactNotFoundException(error.response?.params['warehouse']);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findOneByRealm(header, neo4jQuery: PaginationParams) {
    try {
      const { authorization } = header;
      const { realm, language } = header;
      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        realm,
        isDeleted: false,
      });

      if (!wareHousesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const wareHouseChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        wareHousesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false },
        [''],
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [''],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
        neo4jQuery,
      );
      const children = await Promise.all(
        wareHouseChildren.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          if (item.get('children').properties['workingTimes']) {
            item.get('children').properties['workingTimes'] = JSON.parse(
              item.get('children').properties['workingTimes'],
            );
          }
          /////////////////////////////////////////
          const facilityNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [''],
            { isDeleted: false },
            RelationName.RELATED_WITH,
            { isDeleted: false },
            1,
          );

          if (facilityNode.length > 0) {
            item.get('children').properties['place'] = facilityNode[0].get('children').properties.name;
          }

          const userNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            ['Virtual'],
            { isDeleted: false },
            RelationName.WAREHOUSE_OFFICER,
            { isDeleted: false },
            1,
          );

          if (userNode.length > 0) {
            const url = userNode[0].get('children').properties.url;
            let mainUser;
            if (userNode[0].get('children').properties.urlType == 'GET') {
              mainUser = await this.httpService.get(url, { authorization });
              item.get('children').properties['username'] = mainUser.properties.username;
            }
          }

          // if (spaceNode.length > 0) {
          //   const url = spaceNode[0].get('children').properties.url;
          //   let structureParents;
          //   if (spaceNode[0].get('children').properties.urlType == 'POST') {
          //     structureParents = await this.httpService.post(
          //       url,
          //       {
          //         identifier: spaceNode[0].get('children').properties.referenceId,
          //         label: spaceNode[0].get('children').properties.referenceLabel,
          //       },
          //       { authorization },
          //     );
          //     item.get('children').properties['structureName'] = structureParents.properties.name
          //   }
          //   else if (spaceNode[0].get('children').properties.urlType == 'GET') {
          //     structureParents = await this.httpService.get(
          //       url,  { authorization },
          //     );
          //     item.get('children').properties['structureName'] = structureParents.properties.name
          //   }

          //   item.get('children').properties[spaceNode[0].get('children').properties.type] = structureParents;
          // }

          // const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
          //   item.get('children').properties['id'],
          //   [Neo4jLabelEnum.SPARE],
          //   { isDeleted: false },
          //   [],
          //   { isDeleted: false, language },
          //   RelationName.CLASSIFIED_BY,
          //   { isDeleted: false },
          //   1,
          // );

          // if (categoryNode.length > 0) {
          //   item.get('children').properties['category'] = categoryNode[0].get('children').properties.name;
          // }
          // const typeNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          //   item.get('children').properties['id'],
          //   item.get('children').labels,
          //   { isDeleted: false },
          //   [Neo4jLabelEnum.TYPE],
          //   { isDeleted: false },
          //   [],
          //   RelationName.PARENT_OF,
          //   { isDeleted: false },
          //   '',
          // );

          // if (typeNode.length > 0) {
          //   item.get('children').properties['type'] = typeNode[0].get('parent').properties.name;

          //   const getMeasurementUnitOfType= await this.neo4jService.findChildrensByIdAndFilters(
          //     typeNode[0].get('parent').identity.low,
          //     [Neo4jLabelEnum.TYPE],
          //     {isDeleted: false},
          //     ['MeasurementUnit'],
          //     {isDeleted:false},
          //     RelationName.MEASUREMENT_UNIT_BY,
          //     {isDeleted:false},
          //     1
          //   )
          //   item.get('children').properties['measurementUnit']= getMeasurementUnitOfType[0]['_fields'][1].properties.name;

          // }
          /////////////////////////////////////////
          return item.get('children').properties;
        }),
      );
      const finalResponse = { ...wareHousesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumn(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
  ) {
    try {
      const { realm } = header;
      const wareHouseNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        realm,
        isDeleted: false,
      });
      if (!wareHouseNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        wareHouseNode[0].get('n').identity.low,
        wareHouseNode[0].get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        'PARENT_OF',
        {},
        '',
        neo4jQuery,
        searchColumn,
        searchString,
        searchType,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...wareHouseNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }

  async findWithSearchStringByColumnTotalCount(
    header,
    searchColumn: string,
    searchString: string,
    searchType: SearchType,
  ) {
    try {
      const { realm } = header;
      const wareHouseNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        realm,
        isDeleted: false,
      });
      if (!wareHouseNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        wareHouseNode[0].get('n').identity.low,
        wareHouseNode[0].get('n').labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [],
        'PARENT_OF',
        {},
        '',
        searchColumn,
        searchString,
        searchType,
      );

      return { totalCount };
    } catch (error) {}
  }

  async multiFindWithSearchStringByColumn(header, searchPaginationParamsDto: SearchPaginationParamsDto) {
    try {
      const { realm } = header;
      const wareHouseNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        realm,
        isDeleted: false,
      });
      if (!wareHouseNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const finalResponse = [];

      for (let j = 0; j < searchPaginationParamsDto.getArray.length; j++) {
        const { neo4jQuery, searchParams } = searchPaginationParamsDto.getArray[j];
        const { searchColumn, searchType, searchString } = searchParams;

        neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
        const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
          wareHouseNode[0].get('n').identity.low,
          wareHouseNode[0].get('n').labels,
          { isDeleted: false },
          [],
          { isDeleted: false },
          [],
          'PARENT_OF',
          {},
          '',
          neo4jQuery,
          searchColumn,
          searchString,
          searchType,
        );
        if (matchedNodes.length > 0) {
          const children = [];
          for (let i = 0; i < matchedNodes.length; i++) {
            matchedNodes[i].get('children').properties['id'] = matchedNodes[i].get('children').identity.low;
            children.push(matchedNodes[i].get('children').properties);
          }
          finalResponse.push({ ...wareHouseNode[0].get('n').properties, children });
        }
      }

      return finalResponse;
    } catch (error) {}
  }
  async gqlUpdate(updateWareHouseInput: UpdateWareHouseInput, header) {
    try {
      const { language, realm } = header;

      if (updateWareHouseInput.payload.endHour !== null) {
        const endHourIsValid = this.isCorrectFormat(updateWareHouseInput.payload['endHour']);

        if (endHourIsValid == false) {
          throw new HttpException(end_hour_is_not_valid_format_object(), 500);
        }
      } else {
        updateWareHouseInput.payload.endHour = '';
      }

      if (updateWareHouseInput.payload.startHour !== null) {
        const startHourIsValid = this.isCorrectFormat(updateWareHouseInput.payload['startHour']);

        if (startHourIsValid == false) {
          throw new HttpException(start_hour_is_not_valid_format_object(), 500);
        }
      } else {
        updateWareHouseInput.payload.startHour = '';
      }

      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        isDeleted: false,
        realm,
      });
      //const wareHouseNode=await this.neo4jService.findByIdAndFilters(+id,['WareHouse'],{isDeleted:false})

      if (wareHousesNode[0].get('n').properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const wareHouseNode = await this.neo4jService.findChildrensByIdAndFilters(
        wareHousesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false, wareHouseCode: updateWareHouseInput.payload.wareHouseCode },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const { Location, ...newWarehouseData } = updateWareHouseInput.payload;

      if (!wareHouseNode.length) {
        WAREHOUSE_NOT_FOUND();
      }
      const wareHouse = new WareHouse();
      const wareHouseObject = assignDtoPropToEntity(wareHouse, {
        ...wareHouseNode[0].get('children').properties,
        ...newWarehouseData,
      });
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +wareHouseNode[0].get('children').identity.low,
        wareHouseNode[0].get('children').labels,
        {},
        [],
        { ...wareHouseObject },
      );

      const locationNode = await this.neo4jService.findByIdAndOrLabelsAndFilters(~~Location.id, Location.label, {
        isDeleted: false,
      });

      if (!locationNode.length) {
        throw new HttpException(location_does_not_exist(), 400);
      }

      // check for previous location and change if it exists
      const warehousePreviousLocation = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
        wareHouseNode[0].get('children').identity.low,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [
          Neo4jLabelEnum.BUILDING,
          Neo4jLabelEnum.SPACE,
          Neo4jLabelEnum.FLOOR,
          Neo4jLabelEnum.BLOCK,
          Neo4jLabelEnum.ZONE,
          Neo4jLabelEnum.JOINT_SPACE,
        ],
        RelationName.IS_A,
        {},
        '',
        true,
      );

      if (warehousePreviousLocation.length > 0) {
        const previousLoc = warehousePreviousLocation[0]['_fields'][1];
        const previousLocId = previousLoc['identity']['low'];
        const currentLocId = Location.id;
        if (+previousLocId !== +currentLocId) {
          // delete old one
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            previousLocId,
            previousLoc.labels,
            { isDeleted: false },
            +updateWareHouseInput.id,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            RelationName.IS_A,
            { isDeleted: false },
            { isDeleted: true },
          );
        }
      }
      // create new relation with location
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        locationNode[0].get('n').identity.low,
        locationNode[0].get('n').labels,
        {},
        +updateWareHouseInput.id,
        [Neo4jLabelEnum.WAREHOUSE],
        {},
        RelationName.IS_A,
        { isDeleted: false },
      );
      return updateWareHouseInput;
    } catch (error) {
      throw error;
    }
  }

  async delete({ id, labels }: DeleteNodeArgs) {
    try {
      const node = await this.neo4jService.findByIdAndFilters(+id, labels, { isDeleted: false });
      if (!node) {
        /* not found error */
        NODE_NOT_FOUND();
      }
      if (!node.properties.canDelete) {
        // can't delete error
        CANT_DELETE_NODE();
      }

      const parentNode = await this.neo4jService.findChildrensByIdAndFilters(
        +node.identity.low,
        node.labels,
        {},
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        true,
      );

      const deletedNode = await this.neo4jService.updateByIdAndFilter(node.identity.low, node.labels, {}, [], {
        isDeleted: true,
      });

      const deletedRelationToParentNode = await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        +parentNode[0].get('children').identity.low,
        parentNode[0].get('children').labels,
        {},
        node.identity.low,
        node.labels,
        {},
        RelationName.PARENT_OF,
        { isDeleted: false },
        { isDeleted: true },
      );
      return { id: 1 };
    } catch (error) {
      throw error;
    }
  }

  // async gqlCreate(createWareHouseInput: CreateWareHouseInput, header) {
  async gqlCreate(createWareHouseInput: any, header) {
    try {
      const { language, realm, authorization } = header;
      console.log(JSON.stringify(createWareHouseInput, null, 4));
      if (createWareHouseInput.endHour !== null) {
        const endHourIsValid = this.isCorrectFormat(createWareHouseInput['endHour']);

        if (endHourIsValid == false) {
          throw new HttpException(end_hour_is_not_valid_format_object(), 500);
        }
      } else {
        createWareHouseInput.endHour = '';
      }

      if (createWareHouseInput.startHour !== null) {
        const startHourIsValid = this.isCorrectFormat(createWareHouseInput['startHour']);

        if (startHourIsValid == false) {
          throw new HttpException(start_hour_is_not_valid_format_object(), 500);
        }
      } else {
        createWareHouseInput.startHour = '';
      }

      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        isDeleted: false,
        realm,
      });
      //const wareHouseNode=await this.neo4jService.findByIdAndFilters(+id,['WareHouse'],{isDeleted:false})

      if (wareHousesNode[0].get('n').properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const checkWareHouseIsExists = await this.neo4jService.findChildrensByIdAndFilters(
        wareHousesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false, wareHouseCode: createWareHouseInput.wareHouseCode },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const { Location, ...newWarehouseData } = createWareHouseInput;

      const wareHouse = new WareHouse();
      const wareHouseObject = assignDtoPropToEntity(wareHouse, newWarehouseData);
      // add location type if its not a virtual wh
      if (createWareHouseInput.type !== 'Virtual_Warehouse') wareHouseObject.locationType = Location.label;

      const value = await this.neo4jService.createNode(wareHouseObject, ['WareHouse']);
      console.log({ value });

      value['properties']['id'] = value['identity'].low;

      if (createWareHouseInput.type !== 'Virtual_Warehouse') {
        if (checkWareHouseIsExists.length > 0) {
          throw new HttpException(wareHouse_already_exists_error_object(), 400);
        }

        const locationNode = await this.neo4jService.findByIdAndOrLabelsAndFilters(~~Location.id, Location.label, {
          isDeleted: false,
        });

        if (!locationNode.length) {
          throw new HttpException(location_does_not_exist(), 400);
        }

        //connect warehouse to location
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          locationNode[0].get('n').identity.low,
          locationNode[0].get('n').labels,
          { isDeleted: false },
          value.identity.low,
          value['labels'],
          { isDeleted: false },
          RelationName.IS_A,
          { isDeleted: false },
          RelationDirection.RIGHT,
        );
      }

      //classify warehouse
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        wareHousesNode[0].get('n').identity.low,
        wareHousesNode[0].get('n').labels,
        { isDeleted: false },
        value.identity.low,
        value['labels'],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      let foreignUrl = (await this.configService.get('USER_GROUP_URL')) + '/user/userService/groups/byReferenceId';

      if (createWareHouseInput?.authorizedGroupId) {
        createWareHouseInput?.authorizedGroupId?.forEach(async (group) => {
          let url = foreignUrl + '/' + group;
          let userGroupNodeOfUserService;
          try {
            userGroupNodeOfUserService = await this.httpService.get(url, { authorization });
          } catch (e) {}
          const virtualNode = new VirtualNode();
          if (userGroupNodeOfUserService && userGroupNodeOfUserService[0]) {
            virtualNode['referenceLabel'] = userGroupNodeOfUserService[0]['_fields'][0].labels;
          } else {
            virtualNode['referenceLabel'] = [Neo4jLabelEnum.APPLICATION_GROUP];
          }
          virtualNode['urlType'] = 'GET';
          virtualNode['url'] = url;
          virtualNode['referenceId'] = group;
          const virtualNodelabel = Object.assign([], virtualNode['referenceLabel']);
          virtualNodelabel.push(Neo4jLabelEnum.VIRTUAL);
          const createdVirtualNode = await this.neo4jService.createNode(virtualNode, virtualNodelabel);
          if (createdVirtualNode) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              value.identity.low,
              value['labels'],
              { isDeleted: false },
              createdVirtualNode.identity.low,
              createdVirtualNode.identity.labels,
              { isDeleted: false },
              RelationName.AUTORIZED_GROUP,
              { isDeleted: false },
              RelationDirection.RIGHT,
            );
          }
        });
      }

      return value;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;

        if (code == CustomWareHouseError.WAREHOUSE_ALREADY_EXISTS) {
          throw new wareHouse_already_exists_error();
        } else if (code == CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT) {
          throw new start_hour_is_not_valid_format();
        } else if (code == CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT) {
          throw new end_hour_is_not_valid_format();
        }
      }
      throw new HttpException(error, 500);
    }
  }
  async create(createWareHouseDto: CreateWareHouseDto, header) {
    try {
      const { language, realm } = header;

      if (createWareHouseDto.endHour !== null) {
        const endHourIsValid = this.isCorrectFormat(createWareHouseDto['endHour']);

        if (endHourIsValid == false) {
          throw new HttpException(end_hour_is_not_valid_format_object(), 500);
        }
      } else {
        createWareHouseDto.endHour = '';
      }

      if (createWareHouseDto.startHour !== null) {
        const startHourIsValid = this.isCorrectFormat(createWareHouseDto['startHour']);

        if (startHourIsValid == false) {
          throw new HttpException(start_hour_is_not_valid_format_object(), 500);
        }
      } else {
        createWareHouseDto.startHour = '';
      }

      const wareHousesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WAREHOUSES], {
        isDeleted: false,
        realm,
      });
      //const wareHouseNode=await this.neo4jService.findByIdAndFilters(+id,['WareHouse'],{isDeleted:false})

      if (wareHousesNode[0].get('n').properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const checkWareHouseIsExists = await this.neo4jService.findChildrensByIdAndFilters(
        wareHousesNode[0].get('n').identity.low,
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false, wareHouseCode: createWareHouseDto.wareHouseCode },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (checkWareHouseIsExists.length > 0) {
        throw new HttpException(wareHouse_already_exists_error_object(), 400);
      }

      const wareHouse = new WareHouse();
      const wareHouseObject = assignDtoPropToEntity(wareHouse, createWareHouseDto);

      const value = await this.neo4jService.createNode(wareHouseObject, ['WareHouse']);
      value['properties']['id'] = value['identity'].low;

      const wareHouseUrl = `${process.env.WAREHOUSE_URL}/${value.identity.low}`;
      const result = { id: value['identity'].low, label: value['labels'], properties: value['properties'] };

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        wareHousesNode[0].get('n').identity.low,
        wareHousesNode[0].get('n').labels,
        {},
        result['id'],
        result['labels'],
        {},
        RelationName.PARENT_OF,
        { isDeleted: false },
      );

      const finalObjectArray = avaiableCreateVirtualPropsGetter(
        createWareHouseDto,
        userCreateKafkaTopicArray,
        userVirtualProps,
      );

      await this.virtualNodeHandler.createVirtualNode(
        { id: value.identity.low.toString(), label: value.labels, trId: value['properties'].trId },
        wareHouseUrl,
        finalObjectArray,
        header,
      );

      return result;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;

        if (code == CustomWareHouseError.WAREHOUSE_ALREADY_EXISTS) {
          throw new wareHouse_already_exists_error();
        } else if (code == CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT) {
          throw new start_hour_is_not_valid_format();
        } else if (code == CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT) {
          throw new end_hour_is_not_valid_format();
        }
      }
      throw new HttpException(error, 500);
    }
  }

  async update(id: string, updateWareHouseDto: UpdateWareHouseDto, header) {
    try {
      if (updateWareHouseDto.endHour !== null) {
        const endHourIsValid = this.isCorrectFormat(updateWareHouseDto['endHour']);

        if (endHourIsValid == false) {
          throw new HttpException(end_hour_is_not_valid_format_object(), 500);
        }
      } else {
        updateWareHouseDto.endHour = '';
      }

      if (updateWareHouseDto.startHour !== null) {
        const startHourIsValid = this.isCorrectFormat(updateWareHouseDto['startHour']);

        if (startHourIsValid == false) {
          throw new HttpException(start_hour_is_not_valid_format_object(), 500);
        }
      } else {
        updateWareHouseDto.startHour = '';
      }
      const { realm } = header;

      const wareHouseRootNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (!wareHouseRootNode) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      //check if rootNode realm equal to keyclock token realm
      if (wareHouseRootNode['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const updateContactDtoWithoutLabelsAndParentId = {};
      Object.keys(updateWareHouseDto).forEach((element) => {
        if (element != 'labels') {
          updateContactDtoWithoutLabelsAndParentId[element] = updateWareHouseDto[element];
        }
        // if (element == 'workingTimes') {
        //   updateContactDtoWithoutLabelsAndParentId[element] = JSON.stringify(updateWareHouseDto[element]);
        // }
      });
      const dynamicObject = createDynamicCyperObject(updateContactDtoWithoutLabelsAndParentId);

      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        wareHouseRootNode.get('children').labels,
        {},
        [],
        dynamicObject,
      );

      if (!updatedNode) {
        throw new ContactNotFoundException(id);
      }
      const result = {
        id: updatedNode['identity'].low,
        labels: updatedNode['labels'],
        properties: updatedNode['properties'],
      };

      const finalObjectArray = await avaiableUpdateVirtualPropsGetter(
        updateWareHouseDto,
        userUpdateKafkaTopicArray,
        userVirtualProps,
      );

      const wareHouseUrl = `${process.env.WAREHOUSE_URL}/${wareHouseRootNode.get('children').identity.low}`;

      await this.virtualNodeHandler.updateVirtualNode(
        {
          id: id,
          label: wareHouseRootNode.get('children').labels,
          trId: wareHouseRootNode.get('children').properties.trId,
        },
        wareHouseUrl,
        finalObjectArray,
        header,
      );

      // // const value = await this.neo4jService.updateByIdAndFilter(wareHouseObject, ['WareHouse']);
      // // value['properties']['id'] = value['identity'].low;
      // // const result = { id: value['identity'].low, labels: value['labels'], properties: value['properties'] };

      // // await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      // //   wareHousesNode[0].get('n').identity.low,
      // //   wareHousesNode[0].get('n').labels,
      // //   {},
      // //   result['id'],
      // //   result['labels'],
      // //   {},
      // //   RelationName.PARENT_OF,
      // //   { isDeleted: false },
      // // );

      return result;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;

        if (code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          throw new wareHouse_not_found();
        } else if (code == CustomWareHouseError.START_HOUR_IS_NOT_VALID_FORMAT) {
          throw new start_hour_is_not_valid_format();
        } else if (code == CustomWareHouseError.END_HOUR_IS_NOT_VALID_FORMAT) {
          throw new end_hour_is_not_valid_format();
        }
      }
      throw new HttpException(error, 500);
    }
  }

  async addWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header) {
    try {
      const { realm } = header;
      const { facilityId, labels } = facilityProps;

      const wareHouseRootNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      //check if rootNode realm equal to keyclock token realm
      if (wareHouseRootNode['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const wareHouseNode = await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.WAREHOUSE], {
        isDeleted: false,
      });

      const facilityRootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.FACILITY_STRUCTURE], {
        isDeleted: false,
        realm,
      });
      const facilityNode = await this.neo4jService.findByIdAndFilters(+facilityId, labels, { isDeleted: false });

      const checkHasRelation = await this.neo4jService.findChildrensByIdAndFilters(
        facilityRootNode[0]['_fields'][0].identity.low,
        facilityRootNode[0]['_fields'][0].labels,
        { isDeleted: false },
        facilityNode.labels,
        { isDeleted: false, key: facilityNode.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );

      if (checkHasRelation.length == 0) {
        throw new HttpException('these nodes has no relation', 404);
      }

      const alreadyExists = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode['identity'].low,
        wareHouseNode['labels'],
        {},
        facilityNode['labels'],
        { key: facilityNode['properties'].key, isDeleted: false },
        RelationName.RELATED_WITH,
        { isDeleted: false },
        1,
      );

      if (alreadyExists.length > 0) {
        throw new HttpException('bu depo zaten bu binaya eklenmiş', 500);
      } else {
        const data = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          wareHouseNode['identity'].low,
          wareHouseNode['labels'],
          {},
          facilityNode['identity'].low,
          facilityNode['labels'],
          {},
          RelationName.RELATED_WITH,
          { isDeleted: false },
        );

        return data['records'][0]['_fields'];
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async updateWareHouseLocation(id: string, facilityProps: FacilityPropsDto, header) {
    try {
      const { realm } = header;
      const { facilityId, labels } = facilityProps;

      const wareHouseRootNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      //check if rootNode realm equal to keyclock token realm
      if (wareHouseRootNode['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const checkHasRelation = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseRootNode['_fields'][1].identity.low,
        wareHouseRootNode['_fields'][1].labels,
        {},
        [],
        { isDeleted: false },
        RelationName.RELATED_WITH,
        { isDeleted: false },
        1,
      );

      const findNewFacility = await this.neo4jService.findByIdAndFilters(+facilityId, labels, { isDeleted: false });

      if (!findNewFacility) {
        throw new HttpException('bu facility bulunamadı', 500);
      }

      if (findNewFacility.identity.low === checkHasRelation[0]['_fields'][1].identity.low) {
        return { message: 'Bu depo zaten bu binaya bağlı' };
      } else if (checkHasRelation.length > 0) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          checkHasRelation[0]['_fields'][0].identity.low,
          checkHasRelation[0]['_fields'][0].labels,
          {},
          checkHasRelation[0]['_fields'][1].identity.low,
          checkHasRelation[0]['_fields'][1].labels,
          {},
          RelationName.RELATED_WITH,
          { isDeleted: false },
          { isDeleted: true },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          checkHasRelation[0]['_fields'][0].identity.low,
          checkHasRelation[0]['_fields'][0].labels,
          {},
          findNewFacility.identity.low,
          findNewFacility.labels,
          {},
          RelationName.RELATED_WITH,
          { isDeleted: false },
        );
      } else {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          checkHasRelation[0]['_fields'][0].identity.low,
          checkHasRelation[0]['_fields'][0].labels,
          {},
          findNewFacility.identity.low,
          findNewFacility.labels,
          {},
          RelationName.RELATED_WITH,
          { isDeleted: false },
        );
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getWareHousesByUserReferenceId(referenceId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm } = header;

      const wareHouses = await this.neo4jService.findChildrensByLabelAndFiltersWithPagination(
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { referenceId, isDeleted: false },
        [],
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [],
        RelationName.WAREHOUSE_OFFICER,
        { isDeleted: false },
        1,
        neo4jQuery,
      );

      const children = await Promise.all(
        wareHouses.map(async (child) => {
          const facilityNode = await this.neo4jService.findChildrensByIdAndFilters(
            child['_fields'][1].identity.low,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [''],
            { isDeleted: false },
            RelationName.RELATED_WITH,
            { isDeleted: false },
            1,
          );

          child['_fields'][1].properties['id'] = child['_fields'][1].identity.low;

          if (facilityNode.length > 0) {
            child['_fields'][1].properties['place'] = facilityNode[0]['_fields'][1].properties.name;
          }
          return child['_fields'][1];
        }),
      );

      return children;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getWareHousesBySpareReferenceId(referenceId: string, header) {
    try {
      const { realm } = header;

      const wareHouses = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouses?.length == 0) {
        throw new HttpException({ message: 'here is no warehouse' }, HttpStatus.NOT_FOUND);
      }
      const spareWareHouses = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: referenceId },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      let suitableWareHouses = [];
      if (spareWareHouses?.length > 0) {
        suitableWareHouses = await Promise.all(
          spareWareHouses.map((wh) => {
            //Ayrıca realm warehose ları ile bu warehoseler karşılaştırılarak, bu realm e ait olmayan warehose lar ayıklanmalıdır.
            //Burada iterate edilen depolardan , current user ın yetkilisi oldukları süzülaecek... (depoya bağlı user group(lar) dan yaralanarak)

            wh.get('parent').properties.id = wh.get('parent').identity.low;
            wh.get('parent').properties.labels = wh.get('parent').labels;
            wh.get('parent').properties.spareId = wh.get('children').properties.referenceId;
            wh.get('parent').properties.spareName = wh.get('children').properties.name;
            let rvs = 0.0;
            if (wh.get('relation')[0].properties?.reserved) {
              rvs = wh.get('relation')[0].properties?.reserved ?? 0.0;
            }
            wh.get('parent').properties.spareAmount = (wh.get('relation')[0].properties.amount ?? 0.0) - (rvs ?? 0.0);
            return wh.get('parent').properties;
          }),
        );
      }

      return suitableWareHouses;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getWareHousesByResourceReferenceId(referenceId: string, header) {
    try {
      const { realm } = header;

      const wareHouses = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouses?.length == 0) {
        throw new HttpException({ message: 'here is no warehouse' }, HttpStatus.NOT_FOUND);
      }
      const spareWareHouses = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: referenceId },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      let suitableWareHouses = [];
      if (spareWareHouses?.length > 0) {
        suitableWareHouses = await Promise.all(
          spareWareHouses.map((wh) => {
            //Ayrıca realm warehose ları ile bu warehoseler karşılaştırılarak, bu realm e ait olmayan warehose lar ayıklanmalıdır.
            //Burada iterate edilen depolardan , current user ın yetkilisi oldukları süzülaecek... (depoya bağlı user group(lar) dan yaralanarak)

            wh.get('parent').properties.id = wh.get('parent').identity.low;
            wh.get('parent').properties.labels = wh.get('parent').labels;
            wh.get('parent').properties.resourceId = wh.get('children').properties.referenceId;
            wh.get('parent').properties.resourceName = wh.get('children').properties.name;
            let rvs = 0.0;
            if (wh.get('relation')[0].properties?.reserved) {
              rvs = wh.get('relation')[0].properties?.reserved ?? 0.0;
            }
            wh.get('parent').properties.spareAmount = (wh.get('relation')[0].properties.amount ?? 0) - (rvs ?? 0.0);
            return wh.get('parent').properties;
          }),
        );
      }

      return suitableWareHouses;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async multipleGet(data: WareHouseGetDto, header) {
    try {
      const { wareHouseGetArray } = data;
      const wareHouseArray = [];
      for (let index = 0; index < wareHouseGetArray.length; index++) {
        const wareHouse = await this.findOneNodeById(wareHouseGetArray[index].id, header);

        wareHouseArray.push(wareHouse);
      }
      return wareHouseArray;
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
        if (error.response?.code == CustomIfmCommonError.EXAMPLE1) {
        }
      } else if (code >= 5000 && code <= 5999) {
      } else if (code >= 9000 && code <= 9999) {
        if (error.response?.code == CustomTreeError.NODE_NOT_FOUND) {
          throw new ContactNotFoundException(error.response?.params['warehouse']);
        }
      } else {
        throw new HttpException('', 500);
      }
    }
  }

  async getAllMaterialsOfWareHouse(id: string, header) {
    try {
      const { language, realm, authorization } = header;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(+id, [Neo4jLabelEnum.WAREHOUSE], {
        isDeleted: false,
      });

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      const findComponents = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.HAS,
        { isDeleted: false },
        1,
      );

      const findResources = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );

      const findSpares = await this.neo4jService.findChildrensByIdAndFilters(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      let components;
      let resources;
      let spares;

      // if(findComponents.length > 0){

      //   components=await Promise.all(
      //     findComponents.map(async (child) =>
      //   {
      //     let url= child['_fields'][1].properties.url;

      //     const data= await this.httpService.get(url,{authorization});

      //     return data;
      //   })
      //   )
      // }else{
      //   components=[]
      // }

      if (findComponents.length > 0) {
        components = findComponents.map((child) => {
          return child['_fields'][1];
        });
      } else {
        components = [];
      }

      // if(findResources.length > 0){
      //   resources=await Promise.all( findResources.map(async (child) =>
      //   {
      //     let url= child['_fields'][1].properties.url;

      //     const data= await this.httpService.get(url,{authorization});

      //     return data;
      //   })
      //   )

      // }else {
      //   resources=[];
      // }

      if (findResources.length > 0) {
        resources = findResources.map((child) => {
          return child['_fields'][1];
        });
      } else {
        resources = [];
      }

      // if(findSpares.length > 0){
      //   spares=await Promise.all(
      //     findSpares.map(async (child) =>
      //     {
      //       let url= child['_fields'][1].properties.url;

      //     const data= await this.httpService.get(url,{authorization});

      //     return data;
      //     })
      //   )
      // }else {
      //   spares=[];
      // }

      if (findSpares.length > 0) {
        spares = findSpares.map((record) => {
          return {
            ...record.get('children'),
            properties: {
              ...record.get('children').properties,
              amount: record.get('relation').find((rel) => rel.type === RelationName.STORED_IN).properties.amount ?? 0,
            },
          };
        });
      } else {
        spares = [];
      }

      // else {
      //   throw new HttpException(wareHouse_has_no_material_object(),404)
      // }
      const data = [...components, ...spares, ...resources];

      return data;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getAllMaterialsOfWareHouseWithPagination(id: string, neo4jQuery: PaginationParams, header) {
    try {
      const { language, realm, authorization } = header;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(+id, [Neo4jLabelEnum.WAREHOUSE], {
        isDeleted: false,
      });

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const findMaterials = await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayWithPagination(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.USER],
        [RelationName.HAS, RelationName.STORED_IN, RelationName.STORED_IN],
        { isDeleted: false },
        1,
        neo4jQuery,
      );

      let materials = [];

      if (findMaterials.length > 0) {
        materials = findMaterials.map((child) => {
          child['_fields'][1]['properties']['id'] = child['_fields'][1]['identity'].low;
          return child['_fields'][1];
        });
      } else {
        materials = [];
      }

      return materials;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getAllMaterialsOfWareHouseWithPaginationTotalCount(id: string, header) {
    try {
      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(+id, [Neo4jLabelEnum.WAREHOUSE], {
        isDeleted: false,
      });

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersAndRelationArrayTotalCount(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [RelationName.HAS, RelationName.STORED_IN, RelationName.STORED_IN],
        { isDeleted: false },
        1,
      );

      totalCount = totalCount[0].get('count').low;

      return { totalCount };
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getAllHistoryOfMaterial(id: string, wareHouseId: string, header) {
    try {
      const { authorization } = header;

      const isparent = await this.neo4jService.findChildOfParentByParentIdAndChildIdWithFiltersAndRelationArray(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        +id,
        [''], // Spare, Component, Resource
        { isDeleted: false },
        [RelationName.STORED_IN, RelationName.STORED_IN, RelationName.HAS],
        { isDeleted: false },
        1,
      );

      const nodeLabel = isparent[0]['_fields'][1].labels[1];

      const getVirtualAsset = await this.httpService.post(
        `${process.env.TYPE_URL2}/getVirtualNodeForWintegration`,
        { id: isparent[0]['_fields'][1].properties.referenceId.toString(), label: nodeLabel },
        { authorization },
      );

      const virtualId = getVirtualAsset.properties.referenceId;

      const wintegrationUrl = `${process.env.WINTEGRATION_URL}/sap/getHistoryOfMaterial`;
      const history = await this.httpService.post(
        wintegrationUrl,
        { id: virtualId.toString(), superSet: nodeLabel },
        { authorization },
      );

      return history;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getAllMaterialsOfWareHouseByLabel(data: WareHouseGetByLabelDto, neo4jQuery: PaginationParams, header) {
    try {
      const { language, realm, authorization } = header;

      const { wareHouseId, label } = data;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        {
          isDeleted: false,
        },
      );

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      let nodes = [];
      let totalCount;

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      switch (label) {
        case SuperSetEnum.SPARE:
          const findSpares = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            [],
            ['Spare'],
            { isDeleted: false },
            [],
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
            neo4jQuery,
          );

          const countSpares = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            ['Spare'],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );

          totalCount = countSpares[0].get('count').low;

          // const findSpares= await this.neo4jService.findChildrensByIdAndFilters(
          //   wareHouseNode.identity.low,
          //   wareHouseNode.labels,
          //   {isDeleted:false},
          //   [],
          //   {isDeleted:false},
          //   RelationName.STORED_IN,
          //   {isDeleted:false},
          //   1
          // )

          if (findSpares.length > 0) {
            nodes = findSpares.map((child) => {
              child['_fields'][1]['properties']['id'] = child['_fields'][1]['identity'].low;
              return child['_fields'][1];
            });
          } else {
            nodes = [];
          }

          break;

        case SuperSetEnum.COMPONENT:
          const findComponents = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            [],
            ['Component'],
            { isDeleted: false },
            [],
            RelationName.HAS,
            { isDeleted: false },
            1,
            neo4jQuery,
          );

          // const findComponents= await this.neo4jService.findChildrensByIdAndFilters(
          //   wareHouseNode.identity.low,
          //   wareHouseNode.labels,
          //   {isDeleted:false},
          //   [],
          //   {isDeleted:false},
          //   RelationName.HAS,
          //   {isDeleted:false},
          //   1
          // )

          const countComponents = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            ['Component'],
            { isDeleted: false },
            RelationName.HAS,
            { isDeleted: false },
            1,
          );

          totalCount = countComponents[0].get('count').low;

          if (findComponents.length > 0) {
            nodes = findComponents.map((child) => {
              child['_fields'][1]['properties']['id'] = child['_fields'][1]['identity'].low;
              return child['_fields'][1];
            });
          } else {
            nodes = [];
          }

          break;

        case SuperSetEnum.RESOURCE:
          // const findResources= await this.neo4jService.findChildrensByIdAndFilters(
          //   wareHouseNode.identity.low,
          //   wareHouseNode.labels,
          //   {isDeleted:false},
          //   [],
          //   {isDeleted:false},
          //   RelationName.STORED_IN,
          //   {isDeleted:false},
          //   1
          // )

          const findResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            [],
            ['Resource'],
            { isDeleted: false },
            [],
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
            neo4jQuery,
          );

          const countResources = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
            wareHouseNode.identity.low,
            wareHouseNode.labels,
            { isDeleted: false },
            ['Resource'],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );

          totalCount = countResources[0].get('count').low;

          if (findResources.length > 0) {
            nodes = findResources.map((child) => {
              child['_fields'][1]['properties']['id'] = child['_fields'][1]['identity'].low;

              return child['_fields'][1];
            });
          } else {
            nodes = [];
          }

          break;
      }

      const returnValue = { totalCount, nodes };
      return returnValue;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findMaterialsWithSearchString(header, wareHouseId: string, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm, language } = header;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
      );

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let children = await this.searchStringRepository.searchByString(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.USER],
        'HAS_VIRTUAL_RELATION',
        { isDeleted: false },
        1,
        neo4jQuery,
        searchString,
      );

      children = await Promise.all(
        children.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;

          return item.get('children').properties;
        }),
      );

      const finalResponse = { ...wareHouseNode.properties, children };

      return finalResponse;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code === CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        } else {
          throw new HttpException(error.message, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findMaterialsWithSearchStringTotalCount(header, wareHouseId: string, searchString: string) {
    try {
      const { realm } = header;

      const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
      );

      if (wareHouseNode.length == 0) {
        throw new HttpException(wareHouse_not_found_object(), 404);
      }

      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        wareHouseNode.identity.low,
        wareHouseNode.labels,
        { isDeleted: false },
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.USER],
        'HAS_VIRTUAL_RELATION',
        { isDeleted: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code === CustomWareHouseError.WAREHOUSE_NOT_FOUND) {
          wareHouse_not_found();
        } else {
          throw new HttpException(error.message, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async updateWareHouseMaterial(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, authorization } = header;

      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateWareHouseMaterialDto.add)) {
        updatedMaterials = updateWareHouseMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateWareHouseMaterialDto.deducted;
        isAdd = false;
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          const ___TEMPORARY_WAREHOUSE_ID = material.wareHouseId;

          const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
            +___TEMPORARY_WAREHOUSE_ID,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
          );

          if (wareHouseNode.length == 0) {
            throw new HttpException(wareHouse_not_found_object(), 404);
          }
          const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
            +___TEMPORARY_WAREHOUSE_ID,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            {},
            '',
          );
          const existingMaterialNodes = wareHouseMaterials
            .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
            .map(({ node, rel }) => {
              console.log(node);
              return {
                referenceId: node.properties.referenceId,
                nodeId: node.identity.low,
                rel,
              };
            });

          let materialAmount: string;
          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = storedInRelationProps.amount ?? 0.0;
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + parseFloat(material.amount ?? 0.0)
              : currentAmount - parseFloat(material.amount ?? 0.0);
            if (!isAdd && currentAmount < parseFloat(material.amount ?? 0.0)) {
              WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR();
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +___TEMPORARY_WAREHOUSE_ID,
              [Neo4jLabelEnum.WAREHOUSE],
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              { amount: newAmount, updatedAt: moment().toISOString(true) },
            );
            materialAmount = newAmount;
          }
          //material needs to be created
          else if (isAdd) {
            let spareUrl = await this.configService.get('SPARE_URL');
            spareUrl = spareUrl + 'identifier' + '/' + material.id;
            const spareNode = await this.httpService.get(spareUrl, { authorization });
            let spareName = '';
            if (spareNode) {
              spareName = spareNode.properties.name;
            }
            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: ___TEMPORARY_WAREHOUSE_ID,
                label: [Neo4jLabelEnum.WAREHOUSE],
              },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              {
                referenceId: material.id.toString(),
                referenceLabel: [Neo4jLabelEnum.SPARE],
                urlType: 'GET',
                url: spareUrl,
                name: spareName,
              },
              RelationName.STORED_IN,
              {
                amount: parseFloat(material.amount ?? 0.0),
                isDeleted: false,
                updatedAt: moment().toISOString(true),
              },
            );
            materialAmount = parseFloat(material.amount ?? 0.0).toString();
          }

          /////////////////  KAFKA  ///////////////////////////

          const wareHouseUrl =
            (await this.configService.get('WAREHOUSE_URL')) + '/findOne/' + ___TEMPORARY_WAREHOUSE_ID;
          const virtualPropertyFieldForTargetDatabase = 'name';
          let wareHouseName = wareHouseNode.properties.name;

          const itemKafkaObject: CreateKafkaObjectWithTrId = {
            parentId: material.id,
            parentLabel: [Neo4jLabelEnum.SPARE],
            referenceId: ___TEMPORARY_WAREHOUSE_ID,
            referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
            url: wareHouseUrl,
            urlType: 'GET',
            relationName: RelationName.STORED_IN,
            virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
            virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
            name: wareHouseName,
            amount: parseFloat(materialAmount ?? '0.0'),
            reserved: 0.0, // bu metod kullanılmıyor o nedenle hata vermesin diye şimdilik bu satır eklendi.
            trId: trId,
          };
          console.log(
            '***********************************************************  warehose update edildi spare e kafka fırlatıldı',
          );
          await this.kafkaService.producerSendMessage('createSpareRelation', JSON.stringify(itemKafkaObject));

          /////////////////////////////////////////////////////
        }),
      );
      return 'Success!';
    } catch (e) {
      throw e;
    }
  }

  async updateWareHouseMaterialForResource(updateWareHouseMaterialDto: UpdateWareHouseMaterialDto, header) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, authorization } = header;

      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateWareHouseMaterialDto.add)) {
        updatedMaterials = updateWareHouseMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateWareHouseMaterialDto.deducted;
        isAdd = false;
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          const ___TEMPORARY_WAREHOUSE_ID = material.wareHouseId;

          const wareHouseNode = await this.neo4jService.findByIdAndFiltersWithoutError(
            +___TEMPORARY_WAREHOUSE_ID,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
          );

          if (wareHouseNode.length == 0) {
            throw new HttpException(wareHouse_not_found_object(), 404);
          }
          const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
            +___TEMPORARY_WAREHOUSE_ID,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            {},
            '',
          );
          const existingMaterialNodes = wareHouseMaterials
            .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
            .map(({ node, rel }) => {
              console.log(node);
              return {
                referenceId: node.properties.referenceId,
                nodeId: node.identity.low,
                rel,
              };
            });

          let materialAmount: string;
          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = storedInRelationProps.amount ?? 0.0;
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + parseFloat(material.amount ?? 0.0)
              : currentAmount - parseFloat(material.amount ?? 0.0);
            if (!isAdd && currentAmount < parseFloat(material.amount ?? 0.0)) {
              WAREHOUSE_INSUFFICIENT_MATERIAL_ERROR();
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +___TEMPORARY_WAREHOUSE_ID,
              [Neo4jLabelEnum.WAREHOUSE],
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              { amount: newAmount ?? 0.0, updatedAt: moment().toISOString(true) },
            );
            materialAmount = newAmount ?? 0.0;
          }
          //material needs to be created
          else if (isAdd) {
            let resourceUrl = await this.configService.get('RESOURCE_URL');
            resourceUrl = resourceUrl + 'identifier' + '/' + material.id;
            const resourceNode = await this.httpService.get(resourceUrl, { authorization });
            let resourceName = '';
            if (resourceNode) {
              resourceName = resourceNode.properties.name;
            }
            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: ___TEMPORARY_WAREHOUSE_ID,
                label: [Neo4jLabelEnum.WAREHOUSE],
              },
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              {
                referenceId: material.id.toString(),
                referenceLabel: [Neo4jLabelEnum.RESOURCE],
                urlType: 'GET',
                url: resourceUrl,
                name: resourceName,
              },
              RelationName.STORED_IN,
              {
                amount: parseFloat(material.amount ?? 0.0),
                isDeleted: false,
                updatedAt: moment().toISOString(true),
              },
            );
            materialAmount = parseFloat(material.amount ?? 0.0).toString();
          }

          /////////////////  KAFKA  ///////////////////////////

          const wareHouseUrl =
            (await this.configService.get('WAREHOUSE_URL')) + '/findOne/' + ___TEMPORARY_WAREHOUSE_ID;
          const virtualPropertyFieldForTargetDatabase = 'name';
          let wareHouseName = wareHouseNode.properties.name;
          console.log('..................................................................', material.id);
          const itemKafkaObject: CreateKafkaObjectWithTrId = {
            parentId: material.id,
            parentLabel: [Neo4jLabelEnum.RESOURCE],
            referenceId: ___TEMPORARY_WAREHOUSE_ID,
            referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
            url: wareHouseUrl,
            urlType: 'GET',
            relationName: RelationName.STORED_IN,
            virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
            virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
            name: wareHouseName,
            amount: parseFloat(materialAmount ?? '0.0'),
            reserved: 0.0, // bu metod kullanılmıyor o nedenle hata vermesin diye şimdilik bu satır eklendi.
            trId: trId,
          };
          console.log;
          //!  resource eklenecek
          await this.kafkaService.producerSendMessage('createResourceRelationV2', JSON.stringify(itemKafkaObject));

          /////////////////////////////////////////////////////
        }),
      );
      return 'Success!';
    } catch (e) {
      throw e;
    }
  }

  // async findWithLimitedIdSearchString(warehouseId:string, header: any, searchIdDto: SearchByIdDto, neo4jQuery: any, searchString: any){
  //   try {
  //     const { realm, language } = header;
  //     const { materialIdObjectArray } = searchIdDto;

  //     let materialIdArray = materialIdObjectArray.map((typeIdObject) => {
  //       return typeIdObject.id;
  //     });

  //     const wareHouseNode= await this.neo4jService.findByIdAndFiltersWithoutError(+warehouseId,[Neo4jLabelEnum.WAREHOUSE],{isDeleted:false});

  //     neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
  //     // let children = await this.searchStringRepository.searchByStringWithLimitedByChildrenIds(
  //     //   wareHouseNode[0].identity.low,
  //     //   wareHouseNode[0].labels,
  //     //   { isDeleted: false },
  //     //   [],
  //     //   { isDeleted: false },
  //     //   [],
  //     //   'PARENT_OF',
  //     //   { isDeleted: false },
  //     //   '',
  //     //   neo4jQuery,
  //     //   searchString,
  //     //   materialIdArray,
  //     // );
  //   } catch (error) {

  //   }
  // }

  isCorrectFormat = (dateString: string): boolean => {
    const regex = /(?:^|\W)([0-1]?[0-9]|2[0-3]):[0-5]{1}[0-9]{1}(?:$|\W)/g;
    return regex.test(dateString);
  };

  async getWareHouseSpare(wareHouseId: string, spareId: string, realm: string) {
    try {
      const wareHouseControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouseControl?.length == 0) {
        throw new HttpException({ message: 'Warehouse not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      const wareHouseSpares = await this.neo4jService.findChildrensByIdAndFilters(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: spareId },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      const wareHouseSparesWithAmount = await Promise.all(
        wareHouseSpares.map(async (wareHouseSpare) => {
          const reservedAmounts = await this.neo4jService.findChildrensByIdAndFilters(
            +wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, referenceId: spareId },
            RelationName.DELIVEREDSPAREOF,
            { isDeleted: false, hasApproved: false },
            1,
          );
          let totalReservedAmount = 0.0;
          if (reservedAmounts && reservedAmounts?.length > 0) {
            for (let j = 0; j < reservedAmounts.length; j++) {
              totalReservedAmount += reservedAmounts[j].get('relation')[0].properties.reserved ?? 0.0;
            }
          }
          wareHouseSpare.get('relation')[0].properties.amount =
            (wareHouseSpare.get('relation')[0].properties.amount ?? 0.0) - (totalReservedAmount ?? 0.0);
          return wareHouseSpare;
        }),
      );
      return wareHouseSparesWithAmount;
    } catch (error) {
      throw error;
    }
  }
  async getWareHouseResource(wareHouseId: string, resourceId: string, realm: string) {
    try {
      const wareHouseControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouseControl?.length == 0) {
        throw new HttpException({ message: 'Warehouse not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }
      const wareHouseSpares = await this.neo4jService.findChildrensByIdAndFilters(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: resourceId },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      const wareHouseSparesWithAmount = await Promise.all(
        wareHouseSpares.map(async (wareHouseSpare) => {
          const reservedAmounts = await this.neo4jService.findChildrensByIdAndFilters(
            +wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, referenceId: resourceId },
            RelationName.DELIVEREDRESOURCESOF,
            { isDeleted: false, hasApproved: false },
            1,
          );
          let totalReservedAmount = 0.0;
          if (reservedAmounts && reservedAmounts?.length > 0) {
            for (let j = 0; j < reservedAmounts.length; j++) {
              totalReservedAmount += reservedAmounts[j].get('relation')[0].properties.reserved ?? 0.0;
            }
          }
          wareHouseSpare.get('relation')[0].properties.amount =
            (wareHouseSpare.get('relation')[0].properties.amount ?? 0.0) - (totalReservedAmount ?? 0.0);
          return wareHouseSpare;
        }),
      );
      return wareHouseSparesWithAmount;
    } catch (error) {
      throw error;
    }
  }

  async addUpdateDeliveredSpareOfRelation(
    updateWareHouseReservedDeliveredMaterialDto1: UpdateWareHouseReservedDeliveredMaterialDto1,
  ) {
    try {
      const trId = 'tr_' + generateUuid();
      const wareHouseControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm: updateWareHouseReservedDeliveredMaterialDto1.realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouseControl?.length == 0) {
        throw new HttpException(
          { message: 'Warehouse not found in  ' + updateWareHouseReservedDeliveredMaterialDto1 },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (updateWareHouseReservedDeliveredMaterialDto1.operationType == 'reserved') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: updateWareHouseReservedDeliveredMaterialDto1.spareId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );
        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.DELIVEREDSPAREOF,
          { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low.toString(),
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDSPAREOF,
            {
              isDeleted: false,
              reserved: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              delivered: 0.0,
              taskId: +updateWareHouseReservedDeliveredMaterialDto1.taskId,
              hasApproved: false,
              requestedUserId: updateWareHouseReservedDeliveredMaterialDto1.userId,
            },
          );
        } else {
          const oldReservedAmount = spareNode[0].get('relation')[0].properties.reserved ?? 0.0;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDSPAREOF,
            { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
            {
              reserved:
                (oldReservedAmount ?? 0.0) +
                parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount?.toString() ?? '0.0'),
            },
            RelationDirection.RIGHT,
          );
        }
        let oldReservedAmountInStoredIn = 0.0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          oldReservedAmountInStoredIn = sprNode[0].get('relation')[0].properties.reserved ?? 0.0;
        }
        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          {
            reserved:
              (oldReservedAmountInStoredIn ?? 0.0) +
              parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
          },
        );

        /////////////////  KAFKA  ///////////////////////////

        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_URL')) +
          '/findOne/' +
          updateWareHouseReservedDeliveredMaterialDto1.wareHouseId;
        const virtualPropertyFieldForTargetDatabase = 'name';
        let wareHouseName = sprNode[0].get('parent').properties.name;

        const itemKafkaObject: CreateKafkaObjectWithTrId = {
          parentId: sprNode[0].get('children').properties.referenceId,
          parentLabel: [Neo4jLabelEnum.SPARE],
          referenceId: updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
          url: wareHouseUrl,
          urlType: 'GET',
          relationName: RelationName.STORED_IN,
          virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
          virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
          name: wareHouseName,
          amount: sprNode[0].get('relation')[0].properties.amount ?? 0.0,
          reserved:
            (oldReservedAmountInStoredIn ?? 0.0) +
            parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
          trId: trId,
        };

        await this.kafkaService.producerSendMessage('createSpareRelation', JSON.stringify(itemKafkaObject));
        /////////////////////////////////////////////////////////
      } else if (updateWareHouseReservedDeliveredMaterialDto1.operationType == 'delivered') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: updateWareHouseReservedDeliveredMaterialDto1.spareId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.DELIVEREDSPAREOF,
          { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low,
        );

        let reservedAmountInDelivered = 0.0;
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDSPAREOF,
            {
              isDeleted: false,
              delivered: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              reserved: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId,
              hasApproved: true,
              requestedUserId: updateWareHouseReservedDeliveredMaterialDto1.userId,
            },
          );
          reservedAmountInDelivered = parseFloat(
            updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0',
          );
        } else {
          reservedAmountInDelivered = spareNode[0].get('relation')[0].properties.reserved ?? 0.0;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDSPAREOF,
            { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
            {
              delivered: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              hasApproved: true,
            },
            RelationDirection.RIGHT,
          );
        }
        let reservedStoredIn = 0.0;
        let newAmount = 0.0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          // reservedStoredIn = +sprNode[0].get('relation')[0].properties.reserved - +updateWareHouseReservedDeliveredMaterialDto1.amount;
          reservedStoredIn =
            (sprNode[0].get('relation')[0].properties.reserved ?? 0.0) - (reservedAmountInDelivered ?? 0.0);
        }
        if (sprNode[0].get('relation')[0].properties.amount) {
          newAmount =
            (sprNode[0].get('relation')[0].properties.amount ?? 0.0) -
            parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0');
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: reservedStoredIn ?? 0.0, amount: newAmount ?? 0.0 },
          RelationDirection.RIGHT,
        );

        /////////////////  KAFKA  ///////////////////////////

        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_URL')) +
          '/findOne/' +
          updateWareHouseReservedDeliveredMaterialDto1.wareHouseId;
        const virtualPropertyFieldForTargetDatabase = 'name';
        let wareHouseName = sprNode[0].get('parent').properties.name;

        const itemKafkaObject: CreateKafkaObjectWithTrId = {
          parentId: sprNode[0].get('children').properties.referenceId,
          parentLabel: [Neo4jLabelEnum.SPARE],
          referenceId: updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
          url: wareHouseUrl,
          urlType: 'GET',
          relationName: RelationName.STORED_IN,
          virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
          virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
          name: wareHouseName,
          amount: newAmount ?? 0.0,
          reserved: reservedStoredIn ?? 0.0,
          trId: trId,
        };

        await this.kafkaService.producerSendMessage('createSpareRelation', JSON.stringify(itemKafkaObject));
        /////////////////////////////////////////////////////////
      }
    } catch (error) {
      throw error;
    }
  }

  async addUpdateDeliveredResourceOfRelation(
    updateWareHouseReservedDeliveredMaterialDto1: UpdateWareHouseReservedDeliveredMaterialDto1ForResource,
  ) {
    try {
      const trId = 'tr_' + generateUuid();
      const wareHouseControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.WAREHOUSES],
        { isDeleted: false, realm: updateWareHouseReservedDeliveredMaterialDto1.realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (wareHouseControl?.length == 0) {
        throw new HttpException(
          { message: 'Warehouse not found in  ' + updateWareHouseReservedDeliveredMaterialDto1 },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (updateWareHouseReservedDeliveredMaterialDto1.operationType == 'reserved') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: updateWareHouseReservedDeliveredMaterialDto1.resourceId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );
        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.DELIVEREDRESOURCESOF,
          { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low.toString(),
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDRESOURCESOF,
            {
              isDeleted: false,
              reserved: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              delivered: 0.0,
              taskId: +updateWareHouseReservedDeliveredMaterialDto1.taskId,
              hasApproved: false,
              requestedUserId: updateWareHouseReservedDeliveredMaterialDto1.userId,
            },
          );
        } else {
          const oldReservedAmount = spareNode[0].get('relation')[0].properties.reserved ?? 0.0;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDRESOURCESOF,
            { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
            {
              reserved:
                (oldReservedAmount ?? 0.0) +
                parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
            },
            RelationDirection.RIGHT,
          );
        }
        let oldReservedAmountInStoredIn = 0.0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          oldReservedAmountInStoredIn = sprNode[0].get('relation')[0].properties.reserved ?? 0.0;
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          {
            reserved:
              (oldReservedAmountInStoredIn ?? 0.0) +
              parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
          },
        );

        /////////////////  KAFKA  ///////////////////////////

        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_URL')) +
          '/findOne/' +
          updateWareHouseReservedDeliveredMaterialDto1.wareHouseId;
        const virtualPropertyFieldForTargetDatabase = 'name';
        let wareHouseName = sprNode[0].get('parent').properties.name;

        const itemKafkaObject: CreateKafkaObjectWithTrId = {
          parentId: sprNode[0].get('children').properties.referenceId,
          parentLabel: [Neo4jLabelEnum.RESOURCE],
          referenceId: updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
          url: wareHouseUrl,
          urlType: 'GET',
          relationName: RelationName.STORED_IN,
          virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
          virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
          name: wareHouseName,
          amount: sprNode[0].get('relation')[0].properties.amount ?? 0.0,
          reserved:
            (oldReservedAmountInStoredIn ?? 0.0) +
            parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
          trId: trId,
        };

        await this.kafkaService.producerSendMessage('createResourceRelationV2', JSON.stringify(itemKafkaObject));
        /////////////////////////////////////////////////////////
      } else if (updateWareHouseReservedDeliveredMaterialDto1.operationType == 'delivered') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: updateWareHouseReservedDeliveredMaterialDto1.resourceId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.DELIVEREDRESOURCESOF,
          { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low,
        );

        let reservedAmountInDelivered = 0.0;
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDRESOURCESOF,
            {
              isDeleted: false,
              delivered: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              reserved: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId,
              hasApproved: true,
              requestedUserId: updateWareHouseReservedDeliveredMaterialDto1.userId,
            },
          );
          reservedAmountInDelivered = parseFloat(
            updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0',
          );
        } else {
          reservedAmountInDelivered = spareNode[0].get('relation')[0].properties.reserved ?? 0.0;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
            [Neo4jLabelEnum.WAREHOUSE],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.DELIVEREDRESOURCESOF,
            { isDeleted: false, hasApproved: false, taskId: updateWareHouseReservedDeliveredMaterialDto1.taskId },
            {
              delivered: parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0'),
              hasApproved: true,
            },
            RelationDirection.RIGHT,
          );
        }
        let reservedStoredIn = 0.0;
        let newAmount = 0.0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          // reservedStoredIn = +sprNode[0].get('relation')[0].properties.reserved - +updateWareHouseReservedDeliveredMaterialDto1.amount;
          reservedStoredIn =
            (sprNode[0].get('relation')[0].properties.reserved ?? 0.0) - (reservedAmountInDelivered ?? 0.0);
        }
        if (sprNode[0].get('relation')[0].properties.amount) {
          newAmount =
            (sprNode[0].get('relation')[0].properties.amount ?? 0.0) -
            parseFloat(updateWareHouseReservedDeliveredMaterialDto1.amount.toString() ?? '0.0');
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: reservedStoredIn ?? 0.0, amount: newAmount ?? 0.0 },
          RelationDirection.RIGHT,
        );

        /////////////////  KAFKA  ///////////////////////////

        const wareHouseUrl =
          (await this.configService.get('WAREHOUSE_URL')) +
          '/findOne/' +
          updateWareHouseReservedDeliveredMaterialDto1.wareHouseId;
        const virtualPropertyFieldForTargetDatabase = 'name';
        let wareHouseName = sprNode[0].get('parent').properties.name;

        const itemKafkaObject: CreateKafkaObjectWithTrId = {
          parentId: sprNode[0].get('children').properties.referenceId,
          parentLabel: [Neo4jLabelEnum.RESOURCE],
          referenceId: updateWareHouseReservedDeliveredMaterialDto1.wareHouseId,
          referenceLabel: [Neo4jLabelEnum.WAREHOUSE],
          url: wareHouseUrl,
          urlType: 'GET',
          relationName: RelationName.STORED_IN,
          virtualNodeLabels: [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.WAREHOUSE],
          virtualPropertyFieldForTargetDatabase: virtualPropertyFieldForTargetDatabase,
          name: wareHouseName,
          amount: newAmount ?? 0.0,
          reserved: reservedStoredIn ?? 0.0,
          trId: trId,
        };

        await this.kafkaService.producerSendMessage('createResourceRelationV2', JSON.stringify(itemKafkaObject));
        /////////////////////////////////////////////////////////
      }
    } catch (error) {
      throw error;
    }
  }

  async rollBackDeliveredOfSpare(rollBackDeliveredOfSpareDto: RollBackDeliveredOfSpareDto, realm) {
    try {
      const spareVirtual = await this.neo4jService.findChildrensByIdAndFilters(
        +rollBackDeliveredOfSpareDto.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: rollBackDeliveredOfSpareDto.spareId },
        RelationName.DELIVEREDSPAREOF,
        { isDeleted: false, taskId: +rollBackDeliveredOfSpareDto.taskId },
        1,
      );
      await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
        +rollBackDeliveredOfSpareDto.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: rollBackDeliveredOfSpareDto.spareId },
        RelationName.DELIVEREDSPAREOF,
        { isDeleted: false, hasApproved: false, taskId: +rollBackDeliveredOfSpareDto.taskId },
        { hasApproved: true },
        RelationDirection.RIGHT,
      );
      if (spareVirtual?.length > 0) {
        //   await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        //     +rollBackDeliveredOfSpareDto.wareHouseId,
        //     [Neo4jLabelEnum.WAREHOUSE],
        //     {isDeleted:false},
        //     spareVirtual[0].get('children').identity.low,
        //     [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        //     {isDeleted:false},
        //     RelationName.DELIVEREDSPAREOF,
        //     {isDeleted:false,  hasApproved: false , taskId:+rollBackDeliveredOfSpareDto.taskId},
        //     {hasApproved: true },
        //     RelationDirection.RIGHT

        //   );

        const spareVirtualStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
          +rollBackDeliveredOfSpareDto.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +rollBackDeliveredOfSpareDto.taskId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        let newReserved = 0.0;
        if (
          spareVirtualStoredIn?.length > 0 &&
          spareVirtualStoredIn[0].get('relation')[0].properties.reserved &&
          +spareVirtualStoredIn[0].get('relation')[0].properties.reserved > 0
        ) {
          newReserved =
            (spareVirtualStoredIn[0].get('relation')[0].properties.reserved ?? 0.0) -
            (spareVirtual[0].get('relation')[0].reserved ?? 0.0);
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          +rollBackDeliveredOfSpareDto.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          spareVirtual[0].get('children').identity.low,
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: newReserved ?? 0.0 },
          RelationDirection.RIGHT,
        );
      }

      return 'success';
    } catch (error) {
      return error;
    }
  }

  async rollBackDeliveredOfResource(rollBackDeliveredOfResourceDto: RollBackDeliveredOfResourceDto, realm) {
    try {
      const resourceVirtual = await this.neo4jService.findChildrensByIdAndFilters(
        +rollBackDeliveredOfResourceDto.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: rollBackDeliveredOfResourceDto.resourceId },
        RelationName.DELIVEREDRESOURCESOF,
        { isDeleted: false, taskId: +rollBackDeliveredOfResourceDto.taskId },
        1,
      );
      await this.neo4jService.updateRelationByIdAndLabelWithRelationNameAndWithNoRelationCreationFilters(
        +rollBackDeliveredOfResourceDto.wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: rollBackDeliveredOfResourceDto.resourceId },
        RelationName.DELIVEREDRESOURCESOF,
        { isDeleted: false, hasApproved: false, taskId: +rollBackDeliveredOfResourceDto.taskId },
        { hasApproved: true },
        RelationDirection.RIGHT,
      );
      if (resourceVirtual?.length > 0) {
        const resourceVirtualStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
          +rollBackDeliveredOfResourceDto.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +rollBackDeliveredOfResourceDto.taskId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        let newReserved = 0.0;
        if (
          resourceVirtualStoredIn?.length > 0 &&
          resourceVirtualStoredIn[0].get('relation')[0].properties.reserved &&
          +resourceVirtualStoredIn[0].get('relation')[0].properties.reserved > 0
        ) {
          newReserved =
            (resourceVirtualStoredIn[0].get('relation')[0].properties.reserved ?? 0.0) -
            (resourceVirtual[0].get('relation')[0].reserved ?? 0.0);
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          +rollBackDeliveredOfResourceDto.wareHouseId,
          [Neo4jLabelEnum.WAREHOUSE],
          { isDeleted: false },
          resourceVirtual[0].get('children').identity.low,
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: newReserved ?? 0 },
          RelationDirection.RIGHT,
        );
      }

      return 'success';
    } catch (error) {
      return error;
    }
  }

  async getWareHouseLocation(wareHouseId, headers) {
    try {
      const location = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
        +wareHouseId,
        [Neo4jLabelEnum.WAREHOUSE],
        { isDeleted: false },
        [],
        { isDeleted: false },
        [
          Neo4jLabelEnum.BUILDING,
          Neo4jLabelEnum.SPACE,
          Neo4jLabelEnum.FLOOR,
          Neo4jLabelEnum.BLOCK,
          Neo4jLabelEnum.ZONE,
          Neo4jLabelEnum.JOINT_SPACE,
        ],
        RelationName.IS_A,
        {},
        '',
        true,
      );
      if (location?.length && location[0]?._fields.length > 0) {
        const { identity, labels, properties } = location[0]['_fields'][1];
        return {
          id: identity.low,
          ...properties,
          labels,
        };
      } else return null;
    } catch (e) {
      throw e;
    }
  }

  async cancelSparesOrResoucesReservedInWarehousesBasedOnATask(dto: CancelMaterialReservedDto, headers) {
    try {
      const results = [];
      const materialType =
        dto.wareHouseMaterialIds[0]?.materialType == Neo4jLabelEnum.SPARE
          ? 'deliveredspareofSpares'
          : 'deliveredResourcesOf';
      const materialTypeStorenIn =
        dto.wareHouseMaterialIds[0]?.materialType == Neo4jLabelEnum.SPARE ? 'storedInSpares' : 'storedInResources';
      await Promise.all(
        dto?.wareHouseMaterialIds?.map(async (item) => {
          const result = await this.wareHouseModel.update({
            where: {
              id: item.wareHouseId,
              isDeleted: false,
            },
            update: {
              [materialType]: [
                {
                  where: {
                    edge: { isDeleted: false, taskId: dto.taskId },
                    node: { isDeleted: false, referenceId: item?.materialId.toString() },
                  },
                  update: {
                    edge: {
                      hasApproved: true,
                      reserved_SUBTRACT: parseFloat(item?.amount.toString() ?? '0.0'),
                    },
                  },
                },
              ],
              [materialTypeStorenIn]: [
                {
                  where: {
                    edge: { isDeleted: false },
                    node: { isDeleted: false, referenceId: item?.materialId.toString() },
                  },
                  update: {
                    edge: {
                      reserved_SUBTRACT: parseFloat(item?.amount.toString() ?? '0.0'),
                    },
                  },
                },
              ],
            },
          });
          results.push(result);
        }),
      );
    } catch (e) {
      throw e;
    }
  }
}
