import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import * as moment from 'moment';
import { has_not_reference_key } from 'src/common/const/custom.error.object';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('contactListener')
@Unprotected()
export class TypeListenerController {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}

  @EventPattern('createServiceRelation')
  async createAssetListener(@Payload() message) {
    if (!message.value?.referenceId || !message.value?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.value.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']
    console.log(labels);
    console.log(message.value.parentId);

    const parentNode = await this.neo4jService.findByIdAndFilters(
      +message.value.parentId,
      labels,
      { isDeleted: false },
      [],
    );

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
    }

    const virtualObject: CreateKafkaObject = message.value;

    const { parentId, parentLabel, referenceId, referenceLabel } = virtualObject;

    let virtualNodeObject = new VirtualNode();

    virtualNodeObject = assignDtoPropToEntity(virtualNodeObject, virtualObject);
    delete virtualNodeObject['relationName'];
    delete virtualNodeObject['virtualNodeLabel'];

    delete virtualNodeObject['parentId'];
    delete virtualNodeObject['parentLabel'];
    virtualNodeObject['urlType'] = 'GET';
    virtualObject.virtualNodeLabels.push('Virtual');
    const value = await this.neo4jService.createNode(virtualNodeObject, virtualObject.virtualNodeLabels);

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +parentId,
      parentLabel,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }

  @EventPattern('updateContactasRelation')
  async updateContactListener(@Payload() message) {
    if (!message.value?.referenceId) {
      throw new HttpException('id is not provided by service', 400);
    }
    const virtualObject: UpdateKafkaObject = message.value;

    const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
      +virtualObject.exParentId,
      [Neo4jLabelEnum.CONTACT],
      { isDeleted: false },
      virtualObject.virtualNodeLabels,
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      1,
    );
    let virtualNode;
    virtualNodes.forEach((item) => {
      if (item.get('children').properties.referenceId == virtualObject.referenceId) {
        virtualNode = item;
      }
    });

    await this.neo4jService.updateByIdAndFilter(
      virtualNode.get('children').identity.low,
      virtualNode.get('children').labels,
      {},
      [],
      {
        isDeleted: true,
        updatedAt: moment().toISOString(true),
      },
    );
    let lbls = [];
    virtualObject.virtualNodeLabels.forEach((item) => {
      if (item != 'Virtual') {
        lbls.push(item);
      }
    });
    let newVirtualNodeObject = new VirtualNode();
    newVirtualNodeObject['referenceId'] = virtualObject.referenceId;
    newVirtualNodeObject['url'] = virtualObject.url;
    newVirtualNodeObject['referenceLabel'] = lbls;
    newVirtualNodeObject['urlType'] = 'GET';

    const newVirtualNode = await this.neo4jService.createNode(newVirtualNodeObject, virtualObject.virtualNodeLabels);

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +virtualObject.newParentId,
      [Neo4jLabelEnum.CONTACT],
      { isDeleted: false },
      +newVirtualNode.identity.low,
      [Neo4jLabelEnum.VIRTUAL],
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      +virtualObject.newParentId,
      [Neo4jLabelEnum.CONTACT],
      { isDeleted: false },
      +newVirtualNode.identity.low,
      [Neo4jLabelEnum.VIRTUAL],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }

  @EventPattern('updateVirtuaasalNode')
  async updateVirtualNodesListener(@Payload() message) {
    try {
      if (!message.value?.referenceId) {
        throw new HttpException('id is not provided by service', 400);
      }
      const virtualObject: UpdateKafkaObject = message.value;
      message.value?.node?.labels.push('Virtual');
      const virtualNodes = await this.neo4jService.findByLabelAndFilters(
        message.value?.node.labels,
        { isDeleted: false, referenceId: message.value?.referenceId },
        [],
      );

      let virtualNode;
      virtualNodes.forEach((item) => {
        if (item.get('n').properties.referenceId == virtualObject.referenceId) {
          virtualNode = item;
        }
      });

      await this.neo4jService.updateByIdAndFilter(
        virtualNode.get('children').identity.low,
        virtualNode.get('children').labels,
        {},
        [],
        {
          isDeleted: true,
          updatedAt: moment().toISOString(true),
        },
      );
    } catch (error) {}
  }

  @EventPattern('deleteVirtualNoasasdeRelations')
  async deleteRelationListener(@Payload() message) {
    if (!message.value?.referenceId) {
      throw new HttpException(has_not_reference_key(), 400);
    }
    const willDeleteVirtualNodes = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.VIRTUAL],
      {
        referenceId: message.value?.referenceId,
        isDeleted: false,
      },
      [],
    );

    willDeleteVirtualNodes.forEach(async (node) => {
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        node.get('n').identity.low,
        node.get('n').labels,
        { isDeleted: false },
        [],
        {
          isDeleted: true,
          updatedAt: moment().toISOString(true),
        },
      );
    });
  }
}
