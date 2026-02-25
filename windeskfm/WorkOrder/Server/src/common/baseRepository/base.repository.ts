import { Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { NODE_NOTE_FOUND } from 'src/common/const/custom.maintenance.error';
import * as moment from 'moment';
import { getCurrentTime, getCurrentTimeForTimeZone } from '../func/common.func';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';

@Injectable()
export class BaseRepository {
  constructor(private readonly neo4jService: Neo4jService, private readonly virtualNodeCreator: VirtualNodeCreator) {}

  async findNodes(errorCallback, { rootNodeLabels, rootFilters }) {
    try {
      const nodeRecords = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
        ...rootFilters,
      });

      if (!nodeRecords.length) {
        // throw new Error root not found
        errorCallback();
      }

      return nodeRecords;
    } catch (error) {
      throw error;
    }
  }

  async findParentsByRealm(
    errorCallback,
    {
      sourceNode: { sourceId, sourceLabels, sourceProps = {} },
      targetNode: { targetLabels, targetProps = {} },
      relation: { relationName, relationProperties = {} },
    },
  ) {
    try {
      console.log(sourceId, sourceLabels, sourceProps, targetLabels, targetProps, relationName, relationProperties);

      const nodeRecords = await this.neo4jService.getParentByIdAndFilters(
        +sourceId,
        sourceLabels,
        { isDeleted: false, isCanceled: false, ...sourceProps },
        targetLabels,
        { isDeleted: false, isCanceled: false, ...targetProps },
        relationName,
        { isDeleted: false, isCanceled: false, ...relationProperties },
        '',
      );
      console.log(nodeRecords);

      if (!nodeRecords) {
        // throw new Error root not found
        errorCallback();
      }

      return nodeRecords;
    } catch (error) {
      throw error;
    }
  }

  async checkForRootNode(errorCallback, { rootNodeId = null, rootNodeLabels, rootFilters }) {
    try {
      let rootNode;

      //check by id
      if (rootNodeId) {
        rootNode = await this.neo4jService.findByIdAndFilters(+rootNodeId, rootNodeLabels, rootFilters);
      }
      //check by label
      else {
        const rootNodeRecord = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
          ...rootFilters,
        });
        rootNode = rootNodeRecord[0].get('n');
      }

      if (!rootNode) {
        // throw new Error root not found
        errorCallback();
      }

      return rootNode;
    } catch (error) {
      throw error;
    }
  }

  async checkForRootNodev2(errorCallback, { rootNodeId = null, rootNodeLabels, rootFilters }) {
    try {
      let rootNode;

      //check by id
      if (rootNodeId) {
        rootNode = await this.neo4jService.findByIdAndFilters(+rootNodeId, rootNodeLabels, rootFilters);
      }
      //check by label
      else {
        const rootNodeRecord = await this.neo4jService.findByLabelAndFilters(rootNodeLabels, {
          ...rootFilters,
        });
        rootNode = rootNodeRecord[0].get('n');
      }

      if (!rootNode) {
        // throw new Error root not found
        errorCallback();
      }

      return rootNode;
    } catch (error) {
      throw error;
    }
  }

  async addRelation({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
        createdAt: getCurrentTimeForTimeZone('UTC'),
        updatedAt: getCurrentTimeForTimeZone('UTC'),
      },
    },
  }) {
    return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      sourceId,
      sourceLabels,
      { isDeleted: false, isCanceled: false },
      targetId,
      targetLabels,
      { isDeleted: false, isCanceled: false },
      relationName,
      { ...relationProperties },
    );
  }

  //this will replace with AddRelation
  async addRelationV2({
    sourceNode: { sourceId, sourceLabels, sourceProps = {} },
    targetNode: { targetId, targetLabels, targetProps = {} },
    relation: { relationName, relationProperties = {} },
  }) {
    return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      sourceId,
      sourceLabels,
      { isDeleted: false, isCanceled: false, ...sourceProps },
      targetId,
      targetLabels,
      { isDeleted: false, isCanceled: false, ...targetProps },
      relationName,
      {
        isDeleted: false,
        isCanceled: false,
        createdAt: getCurrentTimeForTimeZone('UTC'),
        updatedAt: getCurrentTimeForTimeZone('UTC'),
        ...relationProperties,
      },
    );
  }

  async updateRelation({
    sourceNode: { sourceId, sourceLabels, sourceProps = {} },
    targetNode: { targetId, targetLabels, targetProps = {} },
    relation: {
      relationName,
      relationProperties = {},
      updateRelationProperties = {},
      relationDirection = RelationDirection.RIGHT,
    },
  }) {
    return await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
      +sourceId,
      sourceLabels,
      { isDeleted: false, isCanceled: false, ...sourceProps },
      +targetId,
      targetLabels,
      { isDeleted: false, isCanceled: false, ...targetProps },
      relationName,
      { isDeleted: false, isCanceled: false, ...relationProperties },
      { updatedAt: getCurrentTimeForTimeZone('UTC'), ...updateRelationProperties },
      relationDirection,
    );
  }

  async createNode({ labels, properties, ...restOfArgs }) {
    try {
      if (!Object.keys(restOfArgs).includes('dateParams') && !Object.keys(restOfArgs).includes('dateTimeParams'))
        return await this.neo4jService.createNode(properties, labels);
      // return await this.neo4jService.createNodeWithDateAttribute(
      //   properties,
      //   restOfArgs['dateParams'] ?? [],
      //   restOfArgs['dateTimeParams'] ?? [],
      //   labels,
      // );
      else return '';
      // return await this.neo4jService.createNodeWithDateAttributes(
      //   properties,
      //   restOfArgs['dateParams'] ?? [],
      //   restOfArgs['dateTimeParams'] ?? [],
      //   labels,
      // );
    } catch (e) {
      throw e;
    }
  }

  async createAndConnectVirtualNode({
    sourceNode: { sourceId, sourceLabels },
    targetNode: { targetId, targetLabels, targetUrl },
    virtualNodeContext: { urlType } = { urlType: 'GET' },
    relation: {
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }) {
    try {
      await this.virtualNodeCreator.createVirtualNode(
        {
          identifier: sourceId,
          label: sourceLabels,
        },
        [...targetLabels, Neo4jLabelEnum.VIRTUAL],
        {
          referenceId: targetId,
          referenceLabel: targetLabels,
          urlType,
          url: targetUrl,
        },
        relationName,
        {
          ...relationProperties,
        },
      );
    } catch (e) {
      throw e;
    }
  }

  async updateRelatedNode({ node: { id, labels, props = {} }, update: { updatedLabels = [], updatedProps = {} } }) {
    try {
      await this.neo4jService.updateByIdAndFilter(id, labels, props, updatedLabels, updatedProps);
    } catch (e) {
      throw e;
    }
  }

  async getNode({ node: { id = null, labels, props } }) {
    try {
      if (!id) return await this.neo4jService.findByLabelAndFilters(labels, props);

      return await this.neo4jService.findByIdAndFilters(id, labels, props);
    } catch (err) {
      throw err;
    }
  }

  async getRelatedNodes({
    sourceNode: { sourceId, sourceLabels, sourceProps, sourceNodeDateTimeParams },
    targetNode: { targetLabels, targetProps, targetDateTimeParams },
    relation: {
      isReverse = false,
      relationName,
      relationProperties = {
        isDeleted: false,
        isCanceled: false,
      },
    },
  }: {
    sourceNode: {
      sourceId?: any;
      sourceLabels: any;
      sourceProps: any;
      sourceNodeDateTimeParams?: any;
    };
    targetNode: { targetLabels: any; targetProps: any; targetDateTimeParams?: any };
    relation: {
      isReverse?: any;
      relationName: any;
      relationProperties: any;
    };
  }) {
    try {
      //search by label
      if (!sourceId)
        if (!targetDateTimeParams && !sourceNodeDateTimeParams)
          //search by label without date filters
          return await this.neo4jService.findChildrensByLabelsAndFilters(
            sourceLabels,
            sourceProps,
            targetLabels,
            targetProps,
            relationName,
            relationProperties,
            '',
            isReverse,
          );
        //search with date filters
        else
          return await this.neo4jService.findChildrensByLabelsAndDateFilters(
            sourceLabels,
            sourceProps,
            sourceNodeDateTimeParams,
            targetLabels,
            targetProps,
            targetDateTimeParams,
            relationName,
            relationProperties,
            '',
            isReverse,
          );

      return await this.neo4jService.findChildrensByIdAndFilters(
        sourceId,
        sourceLabels,
        sourceProps,
        targetLabels,
        targetProps,
        relationName,
        relationProperties,
        '',
        isReverse,
      );
    } catch (err) {
      throw err;
    }
  }
}
