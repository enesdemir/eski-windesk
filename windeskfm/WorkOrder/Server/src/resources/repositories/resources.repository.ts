import { HttpException, Injectable } from '@nestjs/common';
import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
} from '../../common/notFoundExceptions/not.found.exception';
import { fieldSorter, NestKafkaService } from '@signumtte/ifmcommon';
import { CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import {
  cannot_add_same_node_error,
  cannot_delete_due_to_used_on_child_nodes_error,
  cannot_due_to_limit_error,
  has_children_error,
  node_not_foundV2,
  parent_already_added_error,
  wrong_parent_error,
} from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { AscendingEnum, SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { CustomTreeError, CustomWorkOrderError } from 'src/common/const/custom.error.enum';
import { PaginationParams } from 'src/common/dto/pagination.query';
import {
  Cannot_Add_Same_Node,
  Cannot_Delete_Due_To_Used_In_Child_Nodes_error,
  Cannot_Due_To_Limit_error,
  Node_Not_Found,
  Node_Not_FoundV2,
  Parent_Already_Added,
} from 'src/common/const/custom.classification.error';
import { BaseOfVirtualNodeOgm, generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import * as moment from 'moment';
import { ResourcesInterface } from 'src/common/interface/resources.interface';
import {
  AssetTypeEnum,
  CreateAssetResourcesArray,
  GetAssetResourcesDto,
  ResourcesOwnerEnum,
} from '../dto/create.asset.resources.dto';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import {
  CreateStructureResourcesArray,
  GetStructureResourcesDto,
  StructureTypeEnum,
} from '../dto/create.structure.resources.dto';
import { DeleteAssetResourcesDto } from '../dto/delete.asset.resources.dto';
import { DeleteStructureResourcesDto } from '../dto/delete.structure.resources.dto';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';
import { SearchAssetResourcesDto, SearchStructureResourcesDto } from '../dto/search.asset.resources.dto';
import { BaseVirtualNodeEntityOgm } from '../entities/resources.entity';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { Resource } from 'src/ogm/types/type-definition.ogm.GENERIC';

@Injectable()
export class ResourcesRepository implements ResourcesInterface<Resource> {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly searchStringRepository: SearchStringRepository,
  ) {}
  async findStructureWithSearchStringByColumn(
    header: any,
    neo4jQuery: any,
    searchColumn: any,
    searchString: any,
    searchType: any,
    searchDto: any,
  ) {
    try {
      const limitedSearchStructureUrl = await this.configService.get('LIMITED_SEARCH_STRUCTURE_BY_COLUMN_URL');
      const limitedSearchWarehouseUrl = await this.configService.get('LIMITED_SEARCH_WAREHOUSE_BY_COLUMN_URL');
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, structureType } = searchDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Facility', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let nodeResources;

      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_STRUCTURE,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      let params = { ...neo4jQuery, searchString, searchColumn, searchType };
      if (structureType === StructureTypeEnum.STRUCTURE) {
        const structureIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId };
        });

        nodeResources = await this.httpService.postWithParams(
          limitedSearchStructureUrl,
          { structureIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      } else {
        const wareHouseIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.postWithParams(
          limitedSearchWarehouseUrl,
          { wareHouseIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }

        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findAssetWithSearchStringByColumn(
    header: any,
    neo4jQuery: any,
    searchColumn: any,
    searchString: any,
    searchType: any,
    searchDto: SearchAssetResourcesDto,
  ) {
    try {
      const limitedSearchTypeUrl = await this.configService.get('LIMITED_SEARCH_TYPE_BY_COLUMN_URL');
      const limitedSearchSystemUrl = await this.configService.get('LIMITED_SEARCH_SYSTEM_BY_COLUMN_URL');
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, assetType } = searchDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Asset', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let nodeResources;

      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      let params = { ...neo4jQuery, searchString, searchColumn, searchType };

      if (assetType === AssetTypeEnum.TYPE) {
        const typeIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId };
        });

        nodeResources = await this.httpService.postWithParams(
          limitedSearchTypeUrl,
          { typeIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      } else {
        const systemIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.postWithParams(
          limitedSearchSystemUrl,
          { systemIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findAssetWithSearchString(
    header: any,
    searchDto: SearchAssetResourcesDto,
    neo4jQuery: PaginationParams,
    searchString: string,
  ) {
    try {
      const limitedSearchTypeUrl = await this.configService.get('LIMITED_SEARCH_TYPE_URL');
      const limitedSearchSystemUrl = await this.configService.get('LIMITED_SEARCH_SYSTEM_URL');
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, assetType } = searchDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Asset', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let nodeResources;

      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      if (assetType === AssetTypeEnum.TYPE) {
        const typeIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId };
        });
        let params = { ...neo4jQuery, searchString };
        nodeResources = await this.httpService.postWithParams(
          limitedSearchTypeUrl,
          { typeIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      } else {
        const systemIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.post(limitedSearchSystemUrl, { systemIdObjectArray }, { authorization });

        return { ...resourcesNode, nodeResources };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async findStructureWithSearchString(
    header: any,
    searchDto: SearchStructureResourcesDto,
    neo4jQuery: PaginationParams,
    searchString: string,
  ) {
    try {
      const limitedSearchStructureUrl = await this.configService.get('LIMITED_SEARCH_STRUCTURE_URL');
      const limitedSearchWarehouseUrl = await this.configService.get('LIMITED_SEARCH_WAREHOUSE_URL');
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, structureType } = searchDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Facility', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let nodeResources;

      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_STRUCTURE,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      if (structureType === StructureTypeEnum.STRUCTURE) {
        const structureIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId };
        });
        let params = { ...neo4jQuery, searchString };
        nodeResources = await this.httpService.postWithParams(
          limitedSearchStructureUrl,
          { structureIdObjectArray },
          { authorization },
          params,
        );

        return { ...resourcesNode, nodeResources };
      } else {
        const systemIdObjectArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.post(
          limitedSearchWarehouseUrl,
          { systemIdObjectArray },
          { authorization },
        );

        return { ...resourcesNode, nodeResources };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }

        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async deleteAssetResource(deleteAssetResourcesDto: DeleteAssetResourcesDto, header: any) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm } = header;
      const { assetType, resourceOwnerId, resourcesObjectArr, resourcesOwner } = deleteAssetResourcesDto;

      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Asset', realm);
      console.log(resourcesNode);

      let nodeResources = await this.neo4jService.findChildrensByIdAndFilters(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
      );
      nodeResources = nodeResources.map((nodeResource) => {
        return nodeResource.get('children').properties.referenceId.toString();
      });
      console.log(nodeResources);
      console.log(resourcesObjectArr);

      for (let index = 0; index < resourcesObjectArr.length; index++) {
        if (!nodeResources.includes(resourcesObjectArr[index].resourceId)) {
          throw new HttpException(node_not_foundV2({}), 400);
        }
      }

      for (let index = 0; index < resourcesObjectArr.length; index++) {
        let updatedAt = currentDateTimeAsUTC;

        const node = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.VIRTUAL, assetType],
          { isDeleted: false, isCanceled: false, referenceId: +resourcesObjectArr[index].resourceId },
          [],
        );
        await this.neo4jService.updateByIdAndFilter(
          node[0].get('n').identity.low,
          node[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: true, isCanceled: false, isActive: false, updatedAt },
        );
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          node[0].get('n').identity.low,
          node[0].get('n').labels,
          {},
          RelationName.HAS_ASSET,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, deletedAt: updatedAt },
        );
      }
      return { message: 'success', statusCode: 200 };
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }

        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_DELETE_DUE_TO_USED_IN_CHILD_NODES) {
          Cannot_Delete_Due_To_Used_In_Child_Nodes_error();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async deleteStructureResource(deleteStructureResourcesDto: DeleteStructureResourcesDto, header: any) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { realm } = header;
      const { structureType, resourceOwnerId, resourcesObjectArr, resourcesOwner } = deleteStructureResourcesDto;

      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Facility', realm);

      let nodeResources = await this.neo4jService.findChildrensByIdAndFilters(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, structureType],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_STRUCTURE,
        { isDeleted: false, isCanceled: false },
        1,
      );
      nodeResources = nodeResources.map((nodeResource) => {
        return nodeResource.get('children').properties.referenceId.toString();
      });
      for (let index = 0; index < resourcesObjectArr.length; index++) {
        if (!nodeResources.includes(resourcesObjectArr[index].resourceId)) {
          throw new HttpException(node_not_foundV2({}), 400);
        }
      }

      if (resourcesOwner === ResourcesOwnerEnum.WORKSPACE) {
        for (let index = 0; index < resourcesObjectArr.length; index++) {
          const isResourceExistOnChild = await this.isStructureResourceExistsInChilds(
            { structureType, resourceOwnerId, resourcesOwner },
            +resourcesObjectArr[index].resourceId,
          );

          if (isResourceExistOnChild) {
            throw new HttpException(cannot_delete_due_to_used_on_child_nodes_error({}), 400);
          }
        }
      }

      for (let index = 0; index < resourcesObjectArr.length; index++) {
        let updatedAt = currentDateTimeAsUTC;
        const node = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.VIRTUAL, structureType],
          { isDeleted: false, isCanceled: false, referenceId: +resourcesObjectArr[index].resourceId },
          [],
        );
        // await this.neo4jService.updateByIdAndFilter(
        //   node[0].get('n').identity.low,
        //   node[0].get('n').labels,
        //   { isDeleted: false, isCanceled: false },
        //   [],
        //   { isDeleted: true, isCanceled: false, isActive: false, updatedAt },
        // );
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          node[0].get('n').identity.low,
          node[0].get('n').labels,
          {},
          RelationName.HAS_STRUCTURE,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, deletedAt: updatedAt },
        );

        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          node[0].get('n').identity.low,
          node[0].get('n').labels,
          {},
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, deletedAt: updatedAt },
        );
      }
      return { message: 'success', statusCode: 200 };
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getParentResourceAsset(getAssetResourcesDto: GetAssetResourcesDto, neo4jQuery: any, header: any) {
    try {
      console.log('here');

      const { authorization } = header;
      const { assetType } = getAssetResourcesDto;
      const getAllTypeUrl = await this.configService.get('GET_TYPE_ARRAY_URL');
      const getAllSystemUrl = await this.configService.get('GET_SYSTEM_ARRAY_URL');

      let parentResources = await this.getParentResourceAssetWithPagination(getAssetResourcesDto, neo4jQuery);
      let totalCount = parentResources.totalCount;
      if (assetType === AssetTypeEnum.TYPE) {
        const parentTypeGetArray = parentResources.parentResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        parentResources = await this.httpService.post(
          getAllTypeUrl,
          { typeGetArray: parentTypeGetArray },
          { authorization },
        );
      } else {
        const parentSystemGetArray = parentResources.parentResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        parentResources = await this.httpService.post(
          getAllSystemUrl,
          { systemGetArray: parentSystemGetArray },
          { authorization },
        );
      }

      return { parentResources, totalCount };
    } catch (error) {
      const code = error.response?.code;
      console.log('error', error);
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async getParentResourceAssetWithPagination(getAssetResourcesDto: GetAssetResourcesDto, neo4jQuery: any) {
    try {
      const { resourceOwnerId, resourcesOwner, assetType } = getAssetResourcesDto;
      if (resourcesOwner === ResourcesOwnerEnum.WORKSPACE) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const parentWorkSpaceNode = await this.neo4jService.getParentByIdAndFilters(
        +resourceOwnerId,
        [resourcesOwner],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      console.log('parentWorkSpaceNode', parentWorkSpaceNode);

      if (!parentWorkSpaceNode || !parentWorkSpaceNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const parentResourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
        parentWorkSpaceNode.get('parent').identity.low,
        parentWorkSpaceNode.get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.RESOURCES],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        1,
      );
      if (!parentResourcesNode || !parentResourcesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      let parentResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        parentResourcesNode[0].get('children').identity.low,
        parentResourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        parentResourcesNode[0].get('children').identity.low,
        parentResourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
      );
      totalCount = totalCount[0].get('count').low;

      return { parentResources, totalCount };
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          console.log('should be here');

          Node_Not_Found();
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async getParentResourceAssetWithoutPagination(getAssetResourcesDto: GetAssetResourcesDto) {
    try {
      const { resourceOwnerId, resourcesOwner, assetType } = getAssetResourcesDto;

      const parentWorkSpaceNode = await this.neo4jService.getParentByIdAndFilters(
        +resourceOwnerId,
        [resourcesOwner],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      const parentResourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
        parentWorkSpaceNode.get('parent').identity.low,
        parentWorkSpaceNode.get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.RESOURCES],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        1,
      );

      if (!parentResourcesNode && !parentResourcesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      let parentResources = await this.neo4jService.findChildrensByIdAndFilters(
        parentResourcesNode[0].get('children').identity.low,
        parentResourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
      );

      return parentResources;
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async isAssetResourceExistsInChilds(getAssetResourcesDto: GetAssetResourcesDto, resourceId) {
    try {
      const { resourceOwnerId, resourcesOwner, assetType } = getAssetResourcesDto;

      const childrenNodes = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
        +resourceOwnerId,
        [resourcesOwner],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER, Neo4jLabelEnum.PROJECT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      for (let index = 0; index < childrenNodes.length; index++) {
        const childResourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
          childrenNodes[index].get('children').identity.low,
          childrenNodes[index].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.RESOURCES],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          {},
          1,
        );
        if (!childResourcesNode || !childResourcesNode.length) {
          throw new HttpException(wrong_parent_error({}), 400);
        }

        let childResources = await this.neo4jService.findChildrensByIdAndFilters(
          childResourcesNode[0].get('children').identity.low,
          childResourcesNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, assetType],
          { isDeleted: false, isCanceled: false, referenceId: resourceId },
          RelationName.HAS_ASSET,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (childResources && childResources?.length) {
          return true;
        }
      }

      return false;
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async isStructureResourceExistsInChilds(getStructureResourcesDto: GetStructureResourcesDto, resourceId) {
    try {
      const { resourceOwnerId, resourcesOwner, structureType } = getStructureResourcesDto;

      const childrenNodes = await this.neo4jService.findChildrensByIdAndNotLabels(
        +resourceOwnerId,
        [resourcesOwner],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      for (let index = 0; index < childrenNodes.length; index++) {
        const childResourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
          childrenNodes[index].get('children').identity.low,
          childrenNodes[index].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.RESOURCES],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          {},
          1,
        );
        if (!childResourcesNode || !childResourcesNode.length) {
          throw new HttpException(wrong_parent_error({}), 400);
        }

        let childResources = await this.neo4jService.findChildrensByIdAndFilters(
          childResourcesNode[0].get('children').identity.low,
          childResourcesNode[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, structureType],
          { isDeleted: false, isCanceled: false, referenceId: resourceId },
          RelationName.HAS_STRUCTURE,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (childResources && childResources?.length) {
          return true;
        }
      }

      return false;
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getParentResourceStructure(
    getStructureResourcesDto: GetStructureResourcesDto,
    neo4jQuery: PaginationParams,
    header: any,
  ) {
    try {
      const { resourceOwnerId, resourcesOwner } = getStructureResourcesDto;
      const { authorization } = header;
      const getAllStructureUrl = await this.configService.get('GET_STRUCTURE_ARRAY_URL');

      let parentResources = await this.getParentStructureResourcesWithPagination(
        +resourceOwnerId,
        [resourcesOwner],
        neo4jQuery,
      );
      console.log(parentResources);

      let totalCount = parentResources.totalCount[0].get('count').low;
      const parentStructureGetArray = parentResources.childrenNode.map((virtualTypeNode) => {
        return {
          id: virtualTypeNode.get('children').properties.referenceId.toString(),
          label: virtualTypeNode.get('children').properties.referenceLabel[0],
        };
      });
      parentResources = await this.httpService.post(
        getAllStructureUrl,
        { structureGetArray: parentStructureGetArray },
        { authorization },
      );
      return { parentResources, totalCount };
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getParentStructureResourcesWithPagination(id: number, labels: string[], neo4jQuery: PaginationParams) {
    try {
      let parent = await this.neo4jService.getParentByIdAndFilters(
        id,
        labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const resourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
        parent.get('parent').identity.low,
        parent.get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.RESOURCES],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        1,
      );
      console.log('parentNode', parent.get('parent'));

      if (!resourcesNode || !resourcesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const childrenNode = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode[0].get('children').identity.low,
        resourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_STRUCTURE,
        {},
        1,
        neo4jQuery,
      );
      let totalCount = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        resourcesNode[0].get('children').identity.low,
        resourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_STRUCTURE,
        {},
        1,
      );

      if (!childrenNode || !childrenNode?.length) {
        if (parent.get('parent').labels[0] === Neo4jLabelEnum.WORK_SPACES) {
          return [];
        }
        const result = await this.getParentStructureResourcesWithPagination(
          parent.get('parent').identity.low,
          parent.get('parent').labels,
          neo4jQuery,
        );
        return result;
      } else {
        return { childrenNode, totalCount };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async getParentStructureResourcesWithoutPagination(id: number, labels: string[]) {
    try {
      let parent = await this.neo4jService.getParentByIdAndFilters(
        id,
        labels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const resourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
        parent.get('parent').identity.low,
        parent.get('parent').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.RESOURCES],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        1,
      );
      console.log('parentNode', parent.get('parent'));

      if (!resourcesNode || !resourcesNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const childrenNode = await this.neo4jService.findChildrensByIdAndFilters(
        resourcesNode[0].get('children').identity.low,
        resourcesNode[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_STRUCTURE,
        {},
        1,
      );

      if (!childrenNode || !childrenNode?.length) {
        if (parent.get('parent').labels[0] === Neo4jLabelEnum.WORK_SPACES) {
          return [];
        }
        const result = await this.getParentStructureResourcesWithoutPagination(
          parent.get('parent').identity.low,
          parent.get('parent').labels,
        );
        return result;
      } else {
        return childrenNode;
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async createStructureResource(createStructureResourcesArray: CreateStructureResourcesArray, header: any) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const trId = 'tr_' + generateUuid();
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, resourcesObjectArr, structureType } = createStructureResourcesArray;

      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Facility', realm);
      const getStructureParentsUrl = await this.configService.get('GET_STRUCTURE_PARENTS_URL');
      let getStructures;

      if (structureType === StructureTypeEnum.STRUCTURE) {
        const getStructureUrl = await this.configService.get('GET_STRUCTURE_ARRAY_URL');
        console.log(getStructureUrl);

        getStructures = await this.httpService.post(
          getStructureUrl,
          { structureGetArray: resourcesObjectArr },
          { authorization },
        );
      } else {
        const getWareHouseUrl = await this.configService.get('GET_WAREHOUSE_ARRAY_URL');
        getStructures = await this.httpService.post(
          getWareHouseUrl,
          { systemGetArray: resourcesObjectArr },
          { authorization },
        );
      }
      if (resourcesOwner === ResourcesOwnerEnum.WORKSPACE) {
        let existingStructures = await this.neo4jService.findChildrensByIdAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_STRUCTURE,
          { isDeleted: false, isCanceled: false },
          1,
        );
        const existingStructuresIdArray = existingStructures.map((existingStructure) => {
          return existingStructure.get('children').properties.referenceId.toString();
        });
        const resourcesObjectIdArr = resourcesObjectArr.map((structure) => {
          return structure.id;
        });
        const existingStructuresIdArrayFiltered =  [];
        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          //if (existingStructuresIdArray.includes(resourcesObjectIdArr[index])) {
            //Cannot_Add_Same_Node();
            let structure = existingStructuresIdArray?.filter(item => item ==  resourcesObjectIdArr[index]);
            if (!structure || structure?.length == 0) {
              existingStructuresIdArrayFiltered?.push(resourcesObjectIdArr[index]);

            }
          //}
        }
        let getStructuresParents = await this.httpService.post(
          getStructureParentsUrl,
          { spaceParentGetArray: resourcesObjectArr },
          { authorization },
        );
        getStructuresParents.flat(2);
        getStructuresParents = [...new Set(getStructuresParents[0])];
         
          const getStructuresParentsFiltered =  [];
          getStructuresParents?.map((item) => {
            let control = false;
          for (let index = 0; index < existingStructuresIdArrayFiltered.length; index++) {
          
            if (item == existingStructuresIdArrayFiltered[index]) {
              control = true;
            }
         } 
         if (!control) {
            getStructuresParentsFiltered.push(item)
          }
        }) 
        
      } else {
        const parentRosurces = await this.getParentStructureResourcesWithoutPagination(+resourceOwnerId, [
          resourcesOwner,
        ]);
        const parentRosurcesIdArr = parentRosurces.map((virtualTypeNode) => {
          return virtualTypeNode.get('children').properties.referenceId.toString();
        });
        const resourcesObjectIdArr = resourcesObjectArr.map((structure) => {
          return structure.id;
        });
        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          if (!parentRosurcesIdArr.includes(resourcesObjectIdArr[index])) {
            Cannot_Due_To_Limit_error();
          }
        }
        let existingStructures = await this.neo4jService.findChildrensByIdAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_STRUCTURE,
          { isDeleted: false, isCanceled: false },
          1,
        );
        const existingStructuresIdArray = existingStructures.map((existingStructure) => {
          return existingStructure.get('children').properties.referenceId.toString();
        });
        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          if (existingStructuresIdArray.includes(resourcesObjectIdArr[index])) {
            Cannot_Add_Same_Node();
          }
        }
      }

      for (let index = 0; index < getStructures.length; index++) {
        let getStructureUrl;
        let method;
        let structure;
        let structureMain;
        if (structureType === StructureTypeEnum.STRUCTURE) {
          getStructureUrl = await this.configService.get('GET_STRUCTURE_URL');
          method = 'POST';
          structure = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN],
            { isDeleted: false, isCanceled: false, realm },
            [Neo4jLabelEnum.FACILITY_STRUCTURE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false, referenceId: +getStructures[index].id },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          structureMain = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.FACILITY_STRUCTURE_MAIN],
            { isDeleted: false, isCanceled: false, realm },
            [],
          );
        } else {
          getStructureUrl = (await this.configService.get('GET_WAREHOUSE_URL')) + `/${getStructures[index].id}`;
          method = 'GET';
          structure = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.WAREHOUSE_MAIN],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false, referenceId: +getStructures[index].id },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          structureMain = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.WAREHOUSE_MAIN],
            { isDeleted: false, isCanceled: false, realm },
            [],
          );
        }

        let virtualNode;
        let createdVirtualNode;
        if (structure?.length > 0) {
          createdVirtualNode = structure[0].get('children');
        } else {
          virtualNode = new BaseVirtualNodeEntityOgm();
          virtualNode['url'] = getStructureUrl;
          virtualNode['urlType'] = method;
          virtualNode['referenceId'] = getStructures[index].id;
          virtualNode['referenceLabel'] = getStructures[index].labels;
          virtualNode['class'] = getStructures[index].labels[0];
          virtualNode['type'] = getStructures[index].labels[0];
          virtualNode['virtualPropertyField'] = 'name';
          virtualNode['name'] = getStructures[index].properties['name'];
          virtualNode['trId'] = trId;

          createdVirtualNode = await this.neo4jService.createNode(virtualNode, [Neo4jLabelEnum.VIRTUAL, structureType]);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            structureMain[0].get('n').identity.low,
            structureMain[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            structureMain[0].get('n').identity.low,
            structureMain[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }

        let createdAt = currentDateTimeAsUTC;

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_STRUCTURE,
          { isDeleted: false, isCanceled: false, trId, createdAt },
          RelationDirection.RIGHT,
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false, trId, createdAt },
          RelationDirection.RIGHT,
        );

        const itemKafkaObject: CreateKafkaObject = {
          parentId: getStructures[index].id,
          parentLabel: getStructures[index].labels,
          referenceId: resourceOwnerId,
          referenceLabel: [resourcesOwner],
          url: 'WORKSPACE_URL',
          relationName: 'USED_IN_WORKSPACE',
          virtualNodeLabels: [resourcesOwner],
        };

        await this.kafkaService.producerSendMessage('createStructureRelation', JSON.stringify(itemKafkaObject));
      }

      return resourcesNode;
    } catch (error) {
      throw new HttpException(error.response, error.status);
    }
  }
  async getStructureResource(getStructureResourcesDto: GetStructureResourcesDto, neo4jQuery: any, header: any) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner } = getStructureResourcesDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Facility', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let nodeResources;
      const getAllStructureUrl = await this.configService.get('GET_STRUCTURE_ARRAY_URL');
      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.FACILITY_STRUCTURE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_STRUCTURE,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      let totalCount = virtualNodeResources?.length;

      const nodeStructureGetArray = virtualNodeResources.map((virtualTypeNode) => {
        return {
          id: virtualTypeNode.get('children').properties.referenceId.toString(),
          label: virtualTypeNode.get('children').properties.referenceLabel[0],
        };
      });
      nodeResources = await this.httpService.post(
        getAllStructureUrl,
        { structureGetArray: nodeStructureGetArray },
        { authorization },
      );

      for (let index = 0; index < virtualNodeResources?.length; index++) {
        if (nodeResources[index]) {
             nodeResources[index].realNodeId = virtualNodeResources[index].get('children').identity.low.toString();
        }
       
      }

      return { ...resourcesNode, totalCount, nodeResources };
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async getResourcesNode(resourcesOwnerId: string, resourcesOwnerLabel: string, resourcesOwnerType: string, realm) {
    try {
      let parent;

      if (resourcesOwnerLabel === ResourcesOwnerEnum.WORKSPACE) {
        parent = await this.neo4jService.getParentByIdAndFilters(
          +resourcesOwnerId,
          [resourcesOwnerLabel],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACES],
          { realm, isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
      } else {
        console.log(resourcesOwnerType);

        //buraya resourcesOwnerType propertisi eklenecek
        parent = await this.neo4jService.getParentByIdAndFilters(
          +resourcesOwnerId,
          [resourcesOwnerLabel],
          { isDeleted: false, isCanceled: false, folderType: resourcesOwnerType },
          [],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
      }

      if (!parent || !parent.length) {
        Node_Not_Found();
      }

      const resourcesNode = await this.neo4jService.findChildrensByIdAndFilters(
        +resourcesOwnerId,
        [resourcesOwnerLabel],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.RESOURCES],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        1,
      );

      if (!resourcesNode || !resourcesNode.length) {
        Node_Not_Found();
      }
      return resourcesNode[0].get('children');
    } catch (error) {
      throw new Error(error);
    }
  }
  async getAssetResource(getTypeResourcesDto: GetAssetResourcesDto, neo4jQuery: PaginationParams, header: any) {
    try {
      const trId = 'tr_' + generateUuid();
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, assetType } = getTypeResourcesDto;
      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Asset', realm);

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let nodeResources;
      const getAllTypeUrl = await this.configService.get('GET_TYPE_ARRAY_URL');
      const getAllSystemUrl = await this.configService.get('GET_SYSTEM_ARRAY_URL');

      let virtualNodeResources = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        resourcesNode.identity.low,
        resourcesNode.labels,
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.VIRTUAL, assetType],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.HAS_ASSET,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      //ilerleyen aşamalarda total count için ayrı bir endpoint yazılabilir!!!!!!
      let totalCount = virtualNodeResources?.length;

      if (assetType === AssetTypeEnum.TYPE) {
        const typeGetArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.post(getAllTypeUrl, { typeGetArray }, { authorization });
        for (let index = 0; index < virtualNodeResources?.length; index++) {
          nodeResources[index].realNodeId = virtualNodeResources[index].get('children').identity.low.toString();
        }
        console.log(nodeResources);

        return { ...resourcesNode, totalCount, nodeResources };
      } else {
        const systemGetArray = virtualNodeResources.map((virtualTypeNode) => {
          return { id: virtualTypeNode.get('children').properties.referenceId.toString() };
        });

        nodeResources = await this.httpService.post(getAllSystemUrl, { systemGetArray }, { authorization });
        for (let index = 0; index < virtualNodeResources?.length; index++) {
          nodeResources[index].realNodeId = virtualNodeResources[index].get('children').identity.low.toString();
        }
        return { ...resourcesNode, totalCount, nodeResources };
      }
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_Found();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async createAssetResource(createTypeResourcesArray: CreateAssetResourcesArray, header: any) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const trId = 'tr_' + generateUuid();
      const { realm, language, authorization } = header;
      const { resourceOwnerId, resourcesOwner, resourcesObjectArr, assetType } = createTypeResourcesArray;
      console.log(resourcesOwner);

      const resourcesNode = await this.getResourcesNode(resourceOwnerId, resourcesOwner, 'Asset', realm);

      let getAssets;

      if (assetType === AssetTypeEnum.TYPE) {
        const getTypeUrl = await this.configService.get('GET_TYPE_ARRAY_URL');

        getAssets = await this.httpService.post(getTypeUrl, { typeGetArray: resourcesObjectArr }, { authorization });
      } else {
        const getSystemUrl = await this.configService.get('GET_SYSTEM_ARRAY_URL');
        getAssets = await this.httpService.post(
          getSystemUrl,
          { systemGetArray: resourcesObjectArr },
          { authorization },
        );
      }
      if (resourcesOwner === ResourcesOwnerEnum.WORKSPACE) {
        let existingAssets = await this.neo4jService.findChildrensByIdAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, assetType],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_ASSET,
          { isDeleted: false, isCanceled: false },
          1,
        );
        let existingAssetIdArray = existingAssets.map((existingStructure) => {
          return existingStructure.get('children').properties.referenceId.toString();
        });
        console.log('existingAssetIdArray', existingAssetIdArray);

        const resourcesObjectIdArr = resourcesObjectArr.map((structure) => {
          return structure.id;
        });
        console.log('resourcesObjectIdArr', resourcesObjectIdArr);

        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          if (existingAssetIdArray.includes(resourcesObjectIdArr[index])) {
            throw new HttpException(cannot_add_same_node_error({}), 400);
          }
        }
      } else {
        const parentRosurces = await this.getParentResourceAssetWithoutPagination({
          resourceOwnerId,
          resourcesOwner,
          assetType,
        });
        const parentRosurcesIdArr = parentRosurces.map((virtualNode) => {
          return virtualNode.get('children').properties.referenceId.toString();
        });
        console.log('parentRosurcesIdArr', parentRosurcesIdArr);

        const resourcesObjectIdArr = resourcesObjectArr.map((asset) => {
          return asset.id;
        });
        console.log('resourcesObjectIdArr', resourcesObjectIdArr);
        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          if (!parentRosurcesIdArr.includes(resourcesObjectIdArr[index])) {
            throw new HttpException(cannot_due_to_limit_error({}), 400);
          }
        }
        let existingAssets = await this.neo4jService.findChildrensByIdAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, assetType],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_ASSET,
          { isDeleted: false, isCanceled: false },
          1,
        );
        let existingAssetIdArray = existingAssets.map((existingStructure) => {
          return existingStructure.get('children').properties.referenceId.toString();
        });

        for (let index = 0; index < resourcesObjectIdArr.length; index++) {
          if (existingAssetIdArray.includes(resourcesObjectIdArr[index])) {
            throw new HttpException(cannot_add_same_node_error({}), 400);
          }
        }
      }

      for (let index = 0; index < getAssets.length; index++) {
        let getAssetUrl;
        let method;
        let kafkaTopic;
        let asset;
        let assetMain;

        if (assetType === AssetTypeEnum.TYPE) {
          kafkaTopic = 'createTypeRelation';
          getAssetUrl = (await this.configService.get('GET_TYPE_URL')) + `/${getAssets[index].identity.low}`;
          method = 'GET';
          asset = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.TYPE_MAIN],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TYPE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false, referenceId: getAssets[index].identity.low },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          assetMain = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.TYPE_MAIN],
            { isDeleted: false, isCanceled: false, realm },
            [],
          );
        } else {
          kafkaTopic = 'createSystemRelation';
          getAssetUrl = (await this.configService.get('GET_SYSTEM_URL')) + `/${getAssets[index].identity.low}`;
          method = 'GET';
          asset = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.SYSTEM_MAIN],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.SYSTEM, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false, referenceId: getAssets[index].identity.low },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            1,
          );
          assetMain = await this.neo4jService.findByLabelAndFilters(
            [Neo4jLabelEnum.SYSTEM_MAIN],
            { isDeleted: false, isCanceled: false, realm },
            [],
          );
        }
        let virtualNode;
        let createdVirtualNode;
        if (asset?.length > 0) {
          createdVirtualNode = asset[0].get('children');
        } else {
          virtualNode = new BaseVirtualNodeEntityOgm();
          virtualNode['url'] = getAssetUrl;
          virtualNode['urlType'] = method;
          virtualNode['referenceId'] = getAssets[index].identity.low;
          virtualNode['referenceLabel'] = getAssets[index].labels;
          virtualNode['class'] = getAssets[index].labels[0];
          virtualNode['type'] = getAssets[index].labels[0];
          virtualNode['virtualPropertyField'] = 'name';
          virtualNode['name'] = getAssets[index].properties['name'];
          virtualNode['trId'] = trId;

          createdVirtualNode = await this.neo4jService.createNode(virtualNode, [Neo4jLabelEnum.VIRTUAL, assetType]);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            assetMain[0].get('n').identity.low,
            assetMain[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            assetMain[0].get('n').identity.low,
            assetMain[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            createdVirtualNode.identity.low,
            createdVirtualNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
        }

        let createdAt = currentDateTimeAsUTC;
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_ASSET,
          { isDeleted: false, isCanceled: false, trId, createdAt },
          RelationDirection.RIGHT,
        );
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          resourcesNode.identity.low,
          resourcesNode.labels,
          { isDeleted: false, isCanceled: false },
          createdVirtualNode.identity.low,
          createdVirtualNode.labels,
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false, trId, createdAt },
          RelationDirection.RIGHT,
        );

        const itemKafkaObject: CreateKafkaObject = {
          parentId: getAssets[index].id,
          parentLabel: getAssets[index].labels,
          referenceId: resourceOwnerId,
          referenceLabel: [resourcesOwner],
          url: 'WORKSPACE_URL',
          relationName: 'USED_IN_WORKSPACE',
          virtualNodeLabels: [resourcesOwner],
        };

        await this.kafkaService.producerSendMessage(kafkaTopic, JSON.stringify(itemKafkaObject));
      }

      return resourcesNode;
    } catch (error) {
      const code = error.response?.code;
      console.log(error);

      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
        if (error.response?.code == CustomNeo4jError.NOT_FOUND) {
          Node_Not_Found();
        }
      } else if (code >= 9000 && code <= 9250) {
        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUND) {
          Node_Not_Found();
        }

        if (error.response?.code == CustomWorkOrderError.NODE_NOT_FOUNDV2) {
          Node_Not_FoundV2(error.response.params.id);
        }
        if (error.response?.code == CustomWorkOrderError.PARENT_ALREADY_ADDED) {
          Parent_Already_Added();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_DUE_TO_LIMIT) {
          Cannot_Due_To_Limit_error();
        }
        if (error.response?.code == CustomWorkOrderError.CANNOT_ADD_SAME_NODE) {
          Cannot_Add_Same_Node();
        }
        if (error.response?.code == CustomTreeError.WRONG_PARENT) {
          Node_Not_Found();
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.INVALID_CLASSIFICATION) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
        if (error.response?.code == CustomTreeError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException({ message: error.response.message, statusCode: error.status }, error.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async delete(_id: string, header) {
    try {
      const { realm, authorization } = header;
      const serviceNode = await this.neo4jService.findByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
      );
      const node = await this.neo4jService.getParentByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORKFLOWS],
        { realm, isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      let deletedNode;
      let deletedVirtualNode;

      const hasChildrenArray = await this.neo4jService.findChildrensByIdAndFilters(
        +_id,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false, isActive: true },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (hasChildrenArray.length === 0) {
        const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
          +_id,
          [Neo4jLabelEnum.WORKFLOW],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false },
          1,
        );

        Object.keys(virtualNodes).forEach(async (element) => {
          deletedVirtualNode = await this.neo4jService.updateByIdAndFilter(
            +virtualNodes[element]['_fields'][1].identity.low,
            virtualNodes[element]['_fields'][1].labels,
            { isDeleted: false, isCanceled: false },
            [],
            { isDeleted: true, isCanceled: false },
          );
        });

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: serviceNode.identity.low }),
        );

        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +_id,
          [Neo4jLabelEnum.WORKFLOW],
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: true, isCanceled: false, isActive: false },
        );
      } else {
        throw new HttpException(has_children_error({ id: _id }), 400);
      }

      return deletedNode;
    } catch (error) {
      const code = error.response?.code;
      if (code === CustomWorkOrderError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(_id);
      } else if (code === 5001) {
        AssetNotFoundException(_id);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async findWithSearchString(header, neo4jQuery: PaginationParams, searchString) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        return item.get('children').properties;
      });

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringTotalCount(header, searchString: string) {
    try {
      const { realm } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
        '',
        searchString,
      );

      return { totalCount };
    } catch (error) {}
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
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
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

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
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
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      const totalCount = await this.searchStringRepository.searchByStringBySpecificColumnTotalCount(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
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

  async findWithSearchStringWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchString,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByString(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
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

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async findWithSearchStringByColumnWithSearchedStringTotalCount(
    header,
    neo4jQuery: PaginationParams,
    searchColumn,
    searchString,
    searchType: SearchType = SearchType.CONTAINS,
    searchedStringTotalCount: number,
  ) {
    try {
      const { realm, language } = header;
      const servicesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORKFLOWS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      if (!servicesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }

      const paginationParam: PaginationParams = {
        skip: 0,
        limit: searchedStringTotalCount,
        page: 1,
        orderBy: AscendingEnum.ASCENDING,
      };

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const matchedNodes = await this.searchStringRepository.searchByStringBySpecificColumn(
        servicesNode[0].get('n').identity.low,
        servicesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [],
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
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

      const finalResponse = { ...servicesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
}
