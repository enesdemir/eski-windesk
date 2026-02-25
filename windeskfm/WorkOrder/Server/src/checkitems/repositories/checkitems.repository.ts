import { forwardRef, Inject, Injectable, OnApplicationBootstrap } from '@nestjs/common';

import { CheckItemEntity } from '../entities/types.entity';
import { NestKafkaService } from '@signumtte/ifmcommon';

import { assignDtoPropToEntity, CustomNeo4jError, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { CreateTypesDto } from '../dto/create.types.dto';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { invalid_classification, wrong_parent_error } from 'src/common/const/custom.error.object';
import { RelationName } from 'src/common/const/relation.name.enum';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { ConfigService } from '@nestjs/config';
import { avaiableCreateVirtualPropsGetter } from 'src/common/func/virtual.node.props.functions';
import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';

import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import * as moment from 'moment';
import { createKafkaTopicArray, updateKafkaTopicArray, virtualProps } from 'src/common/const/virtual.node.properties';
import { CheckItem, CreateCheckItemInput } from 'src/graphql/gql-types';
import { CheckItemsInterface } from 'src/common/interface/checkitems.interface';
import { Node_Not_Found } from 'src/common/const/custom.classification.error';
import { CheckItemModelClass } from '../model/CheckItem.model';
import { OgmService } from 'src/ogm/ogm.service';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';

const FormData = require('form-data');

@Injectable()
export class CheckItemsRepository extends CheckItemModelClass implements CheckItemsInterface<CheckItem> {
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  //NEO4J REVISED
  async create(createCheckItemDto: CreateCheckItemInput, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      console.log(createCheckItemDto);

      const { realm, authorization, language } = header;

      const checkItemsMainNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKITEMS_MAIN], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });
      console.log('checkItemsMainNOde', checkItemsMainNode);

      if (!checkItemsMainNode.length) Node_Not_Found();

      const checkItemEntity = new CheckItemEntity();
      const checkItemFinalObject = assignDtoPropToEntity(checkItemEntity, createCheckItemDto);
      const checkItem = await this.neo4jService.createNode(checkItemFinalObject, [Neo4jLabelEnum.CHECKITEM]);
      const createdAt = currentDateTimeAsUTC;

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        checkItemsMainNode[0].get('n').identity.low,
        checkItemsMainNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        checkItem.identity.low,
        checkItem.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false, createdAt },
      );

      const response = { id: checkItem.identity.low, labels: checkItem.labels, properties: checkItem.properties };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async update(id, payload, header) {
    try {
      const { realm, authorization, language } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      //if (!checkListNode.length) Node_Not_Found()
      const updatedAt = currentDateTimeAsUTC;
      payload['updatedAt'] = updatedAt;

      const updatedItemNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.CHECKITEM],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        payload,
      );

      const response = {
        id: updatedItemNode.identity.low,
        labels: updatedItemNode.labels,
        properties: updatedItemNode.properties,
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async delete(id, header) {
    try {
      const { realm, authorization, language } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      //if (!checkListNode.length) Node_Not_Found()
      const updatedAt = currentDateTimeAsUTC;

      const updatedItemNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.CHECKITEM],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: true, isCanceled: false, isActive: false, updatedAt },
      );

      const response = {
        id: updatedItemNode.identity.low,
        labels: updatedItemNode.labels,
        properties: updatedItemNode.properties,
      };
      return response;
    } catch (error) {
      throw error;
    }
  }

  async find(id, header) {
    try {
      const { realm, authorization, language } = header;

      const checkItemsMainNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.CHECKITEMS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (!checkItemsMainNode.length) Node_Not_Found();

      return await this.neo4jService.findByIdAndFilters(+id, [Neo4jLabelEnum.CHECKITEM], {
        isDeleted: false,
        isCanceled: false,
      });
    } catch (error) {
      throw error;
    }
  }
}
