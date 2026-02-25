import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject, CreateKafkaObjectAmount, UpdateKafkaObject } from 'src/common/const/kafka.object.type';
import * as moment from 'moment';
import { has_not_reference_key } from 'src/common/const/custom.error.object';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { ResourcesService } from '../services/resources.service';

import * as Sentry from '@sentry/nestjs';
@Controller('contactListener')
@Unprotected()
export class ResourceListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly resourcesService: ResourcesService,
  ) {}

  @EventPattern('createResourceRelation')
  async createAssetListener(@Payload() message) {
    if (!message.value?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.value.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']
    console.log(labels);
    console.log(message.parentId);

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

  @EventPattern('createResourceRelationV2')
  async createResourceListener(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']

    const parentNode = await this.neo4jService.findByIdAndFilters(+message.parentId, labels, { isDeleted: false }, []);

    // if (!parentNode) {
    //   throw new HttpException('node_not_found()', 400);
    // }
    if (parentNode) {
      const virtualObject: CreateKafkaObjectAmount = message;

      virtualObject.referenceId = virtualObject.referenceId.toString();
      const { parentId, parentLabel, referenceId, referenceLabel, amount, reserved } = virtualObject;

      let virtualNodeObject = new VirtualNode();

      virtualNodeObject = assignDtoPropToEntity(virtualNodeObject, virtualObject);
      delete virtualNodeObject['relationName'];
      delete virtualNodeObject['virtualNodeLabels'];
      delete virtualNodeObject['amount'];
      delete virtualNodeObject['reserved'];
      delete virtualNodeObject['parentId'];
      delete virtualNodeObject['parentLabel'];
      virtualNodeObject['urlType'] = 'GET';
      virtualObject.virtualNodeLabels.push('Virtual');

      const resourceVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
        +message.parentId,
        labels,
        { isDeleted: false },
        virtualObject.virtualNodeLabels,
        { isDeleted: false, referenceId: referenceId },
        virtualObject.relationName,
        { isDeleted: false },
        1,
      );

      let value;
      if (resourceVirtualNode?.length == 0) {
        let relFilter = { isDeleted: false };
        relFilter['amount'] = +(virtualObject.amount ?? 0);
        if (referenceLabel.includes(Neo4jLabelEnum.WAREHOUSE)) {
          relFilter['reserved'] = +(virtualObject.reserved ?? 0);
        }

        let vtNodeLabel = JSON.parse(JSON.stringify({ o: referenceLabel }));
        vtNodeLabel.o.push(Neo4jLabelEnum.VIRTUAL);
        const wareHouseOrStructueVirtualNode = await this.neo4jService.findByLabelAndFilters(
          vtNodeLabel.o,
          { isDeleted: false, referenceId },
          [],
        );

        if (wareHouseOrStructueVirtualNode?.length > 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +parentId,
            parentLabel,
            { isDeleted: false },
            wareHouseOrStructueVirtualNode[0].get('n').identity.low,
            wareHouseOrStructueVirtualNode[0].get('n').labels,
            { isDeleted: false },
            virtualObject.relationName,
            relFilter,
            RelationDirection.RIGHT,
          );
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +parentId,
            parentLabel,
            { isDeleted: false },
            wareHouseOrStructueVirtualNode[0].get('n').identity.low,
            wareHouseOrStructueVirtualNode[0].get('n').labels,
            { isDeleted: false },
            RelationName.HAS_VIRTUAL_RELATION,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
        } else {
          value = await this.neo4jService.createNode(virtualNodeObject, virtualObject.virtualNodeLabels);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +parentId,
            parentLabel,
            { isDeleted: false },
            value.identity.low,
            [],
            { isDeleted: false },
            virtualObject.relationName,
            relFilter,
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
      } else {
        let updRelFilter = { amount: amount };
        if (referenceLabel.includes(Neo4jLabelEnum.WAREHOUSE)) {
          updRelFilter['reserved'] = reserved;
        }
        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +parentId,
          parentLabel,
          { isDeleted: false },
          resourceVirtualNode[0].get('children').identity.low,
          resourceVirtualNode[0].get('children').labels,
          { isDeleted: false },
          virtualObject.relationName,
          { isDeleted: false },
          updRelFilter,
          RelationDirection.RIGHT,
        );
      }
    }
  }

  @EventPattern('updateResourceWareHouseRelation')
  async updateResourceWareHouseRelationListener(@Payload() message) {
    const resourcesWareHouses = message;
    if (resourcesWareHouses?.length > 0) {
      for (let i = 0; i < resourcesWareHouses.length; i++) {
        const wareHouseVirtualNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: resourcesWareHouses[i].wareHouseId },
          [],
        );
        let rsc = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +resourcesWareHouses[i].materialId,
          [Neo4jLabelEnum.RESOURCE],
          { isDeleted: false },
          [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
          wareHouseVirtualNode[0].get('n').identity.low.toString(),
        );
        if (rsc?.length > 0) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +resourcesWareHouses[i].materialId,
            [Neo4jLabelEnum.RESOURCE],
            { isDeleted: false },
            wareHouseVirtualNode[0].get('n').identity.low,
            [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            { reserved: +rsc[0].get('relation')[0].properties.reserved - +resourcesWareHouses[i].materialAmount },
            RelationDirection.RIGHT,
          );
        }
      }
    }
  }

  // @EventPattern('updateContactRelation')
  // async updateContactListener(@Payload() message) {
  //   try {
  //     if (!message.value?.referenceId) {
  //       throw new HttpException('id is not provided by service', 400);
  //     }
  //     const virtualObject: UpdateKafkaObject = message;

  //     const virtualNodes = await this.neo4jService.findChildrensByIdAndFilters(
  //       +virtualObject.exParentId,
  //       [Neo4jLabelEnum.CONTACT],
  //       { isDeleted: false },
  //       virtualObject.virtualNodeLabels,
  //       { isDeleted: false },
  //       virtualObject.relationName,
  //       { isDeleted: false },
  //       1,
  //     );
  //     let virtualNode;
  //     virtualNodes.forEach((item) => {
  //       if (item.get('children').properties.referenceId == virtualObject.referenceId) {
  //         virtualNode = item;
  //       }
  //     });

  //     await this.neo4jService.updateByIdAndFilter(
  //       virtualNode.get('children').identity.low,
  //       virtualNode.get('children').labels,
  //       {},
  //       [],
  //       {
  //         isDeleted: true,
  //         updatedAt: moment().toISOString(true),
  //       },
  //     );
  //     let lbls = [];
  //     virtualObject.virtualNodeLabels.forEach((item) => {
  //       if (item != 'Virtual') {
  //         lbls.push(item);
  //       }
  //     });
  //     let newVirtualNodeObject = new VirtualNode();
  //     newVirtualNodeObject['referenceId'] = virtualObject.referenceId;
  //     newVirtualNodeObject['url'] = virtualObject.url;
  //     newVirtualNodeObject['referenceLabel'] = lbls;
  //     newVirtualNodeObject['urlType'] = 'GET';

  //     const newVirtualNode = await this.neo4jService.createNode(newVirtualNodeObject, virtualObject.virtualNodeLabels);

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       +virtualObject.newParentId,
  //       [Neo4jLabelEnum.CONTACT],
  //       { isDeleted: false },
  //       +newVirtualNode.identity.low,
  //       [Neo4jLabelEnum.VIRTUAL],
  //       { isDeleted: false },
  //       virtualObject.relationName,
  //       { isDeleted: false },
  //       RelationDirection.RIGHT,
  //     );

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       +virtualObject.newParentId,
  //       [Neo4jLabelEnum.CONTACT],
  //       { isDeleted: false },
  //       +newVirtualNode.identity.low,
  //       [Neo4jLabelEnum.VIRTUAL],
  //       { isDeleted: false },
  //       RelationName.HAS_VIRTUAL_RELATION,
  //       { isDeleted: false },
  //       RelationDirection.RIGHT,
  //     );
  //   } catch (error) {}
  // }

  // @EventPattern('updateVirtualNode')
  // async updateVirtualNodesListener(@Payload() message) {
  //   try {
  //     if (!message.value?.referenceId) {
  //       throw new HttpException('id is not provided by service', 400);
  //     }
  //     const virtualObject: UpdateKafkaObject = message;
  //     message.value?.node?.labels.push('Virtual');
  //     const virtualNodes = await this.neo4jService.findByLabelAndFilters(
  //       message.value?.node.labels,
  //       { isDeleted: false, referenceId: message.value?.referenceId },
  //       [],
  //     );

  //     let virtualNode;
  //     virtualNodes.forEach((item) => {
  //       if (item.get('n').properties.referenceId == virtualObject.referenceId) {
  //         virtualNode = item;
  //       }
  //     });

  //     await this.neo4jService.updateByIdAndFilter(
  //       virtualNode.get('children').identity.low,
  //       virtualNode.get('children').labels,
  //       {},
  //       [],
  //       {
  //         isDeleted: true,
  //         updatedAt: moment().toISOString(true),
  //       },
  //     );
  //   } catch (error) {}
  // }

  // @EventPattern('deleteVirtualNodeRelations')
  // async deleteRelationListener(@Payload() message) {
  //   try {
  //     if (!message.value?.referenceId) {
  //       throw new HttpException(has_not_reference_key(), 400);
  //     }
  //     const willDeleteVirtualNodes = await this.neo4jService.findByLabelAndFilters(
  //       [Neo4jLabelEnum.VIRTUAL],
  //       {
  //         referenceId: message?.referenceId,
  //         isDeleted: false,
  //       },
  //       [],
  //     );

  //     willDeleteVirtualNodes.forEach(async (node) => {
  //       const updatedNode = await this.neo4jService.updateByIdAndFilter(
  //         node.get('n').identity.low,
  //         node.get('n').labels,
  //         { isDeleted: false },
  //         [],
  //         {
  //           isDeleted: true,
  //           updatedAt: moment().toISOString(true),
  //         },
  //       );
  //     });
  //   } catch (error) {
  //     const code = error.response?.code;

  //     if (code) {
  //       if (code === CustomTreeError.HAS_NOT_REFERENCE_KEY) {
  //         throw new HttpException({ message: error.response.message }, error.status);
  //       }
  //     }
  //     throw new HttpException(error, 500);
  //   }
  // }

  @EventPattern('cancelMaterialsReservedFromAssetForResource')
  async cancelResourcesReservedInAssetBasedOnATask(@Payload() message: CancelMaterialReservedDto) {
    try {
      if (!message?.wareHouseMaterialIds || !message?.taskId) {
        throw new HttpException('key is not available on kafka object', 400);
      }

      await this.resourcesService.cancelResourcesReservedInAssetBasedOnATask(message, {});
    } catch (error) {
      Sentry.captureException(error);
      console.log(error);
    }
  }
}
