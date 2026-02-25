import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers, UseFilters } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { catchError, firstValueFrom, map } from 'rxjs';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
  required_fields_must_entered,
} from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode, VirtualNode1 } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import * as moment from 'moment';
import { has_not_reference_key } from 'src/common/const/custom.error.object';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { WareHouseService } from '../services/warehouse.service';

import * as Sentry from '@sentry/nestjs';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('wareHousesListener')
@Unprotected()
export class WareHousesListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly wareHouseService: WareHouseService,
  ) {}

  @EventPattern('updateWareHouseRelation')
  async updateUserListener(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']

    // const parentNode = await this.neo4jService.findByIdAndFilters(
    //   +message.parentId,
    //   labels,
    //   { isDeleted: false },
    //   [],
    // );

    const parentNode = await this.neo4jService.findByLabelAndFilters(labels, {
      isDeleted: false,
      referenceId: message.parentId,
    });

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
    }

    const virtualObject: CreateKafkaObject = message;

    //const { parentId, parentLabel, referenceId, referenceLabel } = virtualObject;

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
      parentNode[0].get('n').identity.low,
      parentNode[0].get('n').labels,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      virtualObject.relationName,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );

    await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
      parentNode[0].get('n').identity.low,
      parentNode[0].get('n').labels,
      { isDeleted: false },
      value.identity.low,
      [],
      { isDeleted: false },
      RelationName.HAS_VIRTUAL_RELATION,
      { isDeleted: false },
      RelationDirection.RIGHT,
    );
  }

  ////////////////////////7

  async findChildrensByIdAndFilters(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    children_labels: string[] = [],
    children_filters: object = {},
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    reverseRelation: boolean = false,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException(required_fields_must_entered, 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);

      let parameters = { root_id, ...root_filters };
      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `${reverseRelation ? '<' : ''}-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]-${reverseRelation ? '' : '>'}(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        `  WHERE  id(n) = $root_id  RETURN n as parent,m as children, r as relation`;
      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = { ...parameters, ...children_filters, ...relation_filters };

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

  ////////////////////////////////

  @EventPattern('createSupplierRelationInWareHouse')
  async createSupplierRelationListener(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }
    let facilityStructureOrWareHoseNode;

    facilityStructureOrWareHoseNode = await this.findChildrensByIdAndFilters(
      +message?.parentOfParentId,
      message?.parentOfParentLabel,
      { isDeleted: false },
      message?.parentLabel,
      { isDeleted: false, referenceId: message?.parentId },
      RelationName.STORED_IN,
      { isDeleted: false },
      1,
    );

    if (facilityStructureOrWareHoseNode?.length == 0) {
      throw new HttpException('node_not_found()', 400);
    }

    const supplierNode = await this.neo4jService.findChildrensByIdAndFilters(
      facilityStructureOrWareHoseNode[0].get('children').identity.low,
      facilityStructureOrWareHoseNode[0].get('children').labels,
      { isDeleted: false },
      message?.referenceLabel,
      { isDeleted: false, referenceId: message?.referenceId.toString() },
      message?.relationName,
      { isDeleted: false },
      1,
    );
    if (supplierNode?.length > 0) {
      let newAmount = +(supplierNode[0].get('relation')[0].properties.amount ?? 0) + +(message?.amount ?? 0);

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        facilityStructureOrWareHoseNode[0].get('children').identity.low,
        facilityStructureOrWareHoseNode[0].get('children').labels,
        { isDeleted: false },
        supplierNode[0].get('children').identity.low,
        supplierNode[0].get('children').labels,
        { isDeleted: false },
        message?.relationName,
        { isDeleted: false },
        { amount: newAmount },
        RelationDirection.RIGHT,
      );
    } else {
      let virtualNode = new VirtualNode1();
      (virtualNode.referenceId = message?.referenceId),
        (virtualNode.referenceLabel = message?.referenceLabel),
        (virtualNode.url = message?.url),
        (virtualNode['urlType'] = 'GET');

      const createdVirtualNode = await this.neo4jService.createNode(virtualNode, [
        Neo4jLabelEnum.VIRTUAL,
        Neo4jLabelEnum.CONTACT,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        facilityStructureOrWareHoseNode[0].get('children').identity.low,
        facilityStructureOrWareHoseNode[0].get('children').labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        RelationName.SUPPLIER_OF,
        { isDeleted: false, amount: +(message?.amount ?? 0), externalNode: message?.externalNode },
        RelationDirection.RIGHT,
      );
    }
  }

  @EventPattern('deleteVirtualNodeRelations')
  async deleteRelationListener(@Payload() message) {
    try {
      if (!message?.referenceId) {
        throw new HttpException(has_not_reference_key(), 400);
      }
      const willDeleteVirtualNodes = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.VIRTUAL],
        {
          referenceId: message?.referenceId.toString(),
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
    } catch (error) {
      const code = error.response?.code;

      if (code) {
        if (code === CustomTreeError.HAS_NOT_REFERENCE_KEY) {
          throw new HttpException({ message: error.response.message }, error.status);
        }
      }
      throw new HttpException(error, 500);
    }
  }

  @EventPattern('createSupplierRelationInWareHouseForResource')
  async createSupplierRelationListenerForResource(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }
    let facilityStructureOrWareHoseNode;

    facilityStructureOrWareHoseNode = await this.findChildrensByIdAndFilters(
      +message?.parentOfParentId,
      message?.parentOfParentLabel,
      { isDeleted: false },
      message?.parentLabel,
      { isDeleted: false, referenceId: message?.parentId },
      RelationName.STORED_IN,
      { isDeleted: false },
      1,
    );

    if (facilityStructureOrWareHoseNode?.length == 0) {
      throw new HttpException('node_not_found()', 400);
    }

    const supplierNode = await this.neo4jService.findChildrensByIdAndFilters(
      facilityStructureOrWareHoseNode[0].get('children').identity.low,
      facilityStructureOrWareHoseNode[0].get('children').labels,
      { isDeleted: false },
      message?.referenceLabel,
      { isDeleted: false, referenceId: message?.referenceId.toString() },
      message?.relationName,
      { isDeleted: false },
      1,
    );
    if (supplierNode?.length > 0) {
      let newAmount = +(supplierNode[0].get('relation')[0].properties.amount ?? 0) + +(message?.amount ?? 0);

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        facilityStructureOrWareHoseNode[0].get('children').identity.low,
        facilityStructureOrWareHoseNode[0].get('children').labels,
        { isDeleted: false },
        supplierNode[0].get('children').identity.low,
        supplierNode[0].get('children').labels,
        { isDeleted: false },
        message?.relationName,
        { isDeleted: false },
        { amount: newAmount },
        RelationDirection.RIGHT,
      );
    } else {
      let virtualNode = new VirtualNode1();
      (virtualNode.referenceId = message?.referenceId),
        (virtualNode.referenceLabel = message?.referenceLabel),
        (virtualNode.url = message?.url),
        (virtualNode['urlType'] = 'GET');

      const createdVirtualNode = await this.neo4jService.createNode(virtualNode, [
        Neo4jLabelEnum.VIRTUAL,
        Neo4jLabelEnum.CONTACT,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        facilityStructureOrWareHoseNode[0].get('children').identity.low,
        facilityStructureOrWareHoseNode[0].get('children').labels,
        { isDeleted: false },
        createdVirtualNode.identity.low,
        createdVirtualNode.labels,
        { isDeleted: false },
        RelationName.SUPPLIER_OF,
        { isDeleted: false, amount: +(message?.amount ?? 0), externalNode: message?.externalNode },
        RelationDirection.RIGHT,
      );
    }
  }

  @EventPattern('cancelMaterialsReserved')
  async cancelSparesOrResoucesReservedInWarehousesBasedOnATask(@Payload() message: CancelMaterialReservedDto) {
    try {
      if (!message?.wareHouseMaterialIds || !message?.taskId) {
        throw new HttpException('key is not available on kafka object', 400);
      }

      await this.wareHouseService.cancelSparesOrResoucesReservedInWarehousesBasedOnATask(message, {});
    } catch (error) {
      Sentry.captureException(error);
      console.log(error);
    }
  }
}
