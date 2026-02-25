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
import { UseFilters } from '@nestjs/common';
import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { CancelMaterialReservedDto } from '../dto/cancel.materials.reserved';
import { SpareService } from '../services/spare.service';

import * as Sentry from '@sentry/nestjs';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('contactListener')
@Unprotected()
export class SpareListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly spareService: SpareService,
  ) {}

  @EventPattern('createSpareRelation')
  async createAssetListener(@Payload() message) {
    console.log('--------------------------------- createAssetListener  başladı');
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']

    console.log('------------------------------------------------------ payload ----', message);

    const parentNode = await this.neo4jService.findByIdAndFilters(+message.parentId, labels, { isDeleted: false }, []);

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
    }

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

    const spareVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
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
    if (spareVirtualNode?.length == 0) {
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
        console.log('------------------------------ var olan depo virtual node a spare ekleyecek');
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
        console.log('------------------------------ var olan depo virtual node a spare ekledi');
      } else {
        console.log('------------------------------ yeni depo virtual node yaratıp spare ekleyecek');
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
        console.log('------------------------------ yeni depo virtual node yaratıp spare ekledi');
      }
    } else {
      console.log('son else de    -------------------------------');
      let updRelFilter = { amount: amount };
      if (referenceLabel.includes(Neo4jLabelEnum.WAREHOUSE)) {
        updRelFilter['reserved'] = reserved;
      }
      await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
        +parentId,
        parentLabel,
        { isDeleted: false },
        spareVirtualNode[0].get('children').identity.low,
        spareVirtualNode[0].get('children').labels,
        { isDeleted: false },
        virtualObject.relationName,
        { isDeleted: false },
        updRelFilter,
        RelationDirection.RIGHT,
      );
    }
  }

  @EventPattern('updateSpareWareHouseRelation')
  async updateSpareWareHouseRelationListener(@Payload() message) {
    const sparesWareHouses = message;
    if (sparesWareHouses?.length > 0) {
      for (let i = 0; i < sparesWareHouses.length; i++) {
        const wareHouseVirtualNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: sparesWareHouses[i].wareHouseId },
          [],
        );
        let spr = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +sparesWareHouses[i].materialId,
          [Neo4jLabelEnum.SPARE],
          { isDeleted: false },
          [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
          wareHouseVirtualNode[0].get('n').identity.low.toString(),
        );
        if (spr?.length > 0) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +sparesWareHouses[i].materialId,
            [Neo4jLabelEnum.SPARE],
            { isDeleted: false },
            wareHouseVirtualNode[0].get('n').identity.low,
            [Neo4jLabelEnum.WAREHOUSE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.STORED_IN,
            { isDeleted: false },
            { reserved: +spr[0].get('relation')[0].properties.reserved - +sparesWareHouses[i].materialAmount },
            RelationDirection.RIGHT,
          );
        }
      }
    }
  }

  @EventPattern('createSpareRelationFromWintegration')
  async createAssetListenerFromWintegration(@Payload() message) {
    if (!message?.referenceId || !message?.parentId) {
      throw new HttpException('key is not available on kafka object', 400);
    }

    const labels = message.parentLabel.filter((e) => e !== 'Virtual'); // will return ['A', 'C']

    const parentNode = await this.neo4jService.findByIdAndFilters(+message.parentId, labels, { isDeleted: false }, []);

    if (!parentNode) {
      throw new HttpException('node_not_found()', 400);
    }

    const virtualObject: CreateKafkaObject = message;

    const { parentId, parentLabel, referenceId, referenceLabel } = virtualObject;

    let virtualNodeObject = new VirtualNode();

    virtualNodeObject = assignDtoPropToEntity(virtualNodeObject, virtualObject);
    delete virtualNodeObject['relationName'];
    delete virtualNodeObject['virtualNodeLabels'];
    delete virtualNodeObject['parentId'];
    delete virtualNodeObject['parentLabel'];
    virtualNodeObject['urlType'] = 'GET';
    virtualObject.virtualNodeLabels.push('Virtual');

    const spareVirtualNode = await this.neo4jService.findChildrensByIdAndFilters(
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
    if (spareVirtualNode?.length == 0) {
      let relFilter = { isDeleted: false };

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
  //     const virtualObject: UpdateKafkaObject = message.value;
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
  //         referenceId: message.value?.referenceId,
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

  @EventPattern('cancelMaterialsReservedFromAssetForSpare')
  async cancelSparesReservedInAssetBasedOnATask(@Payload() message: CancelMaterialReservedDto) {
    try {
      if (!message?.wareHouseMaterialIds || !message?.taskId) {
        throw new HttpException('key is not available on kafka object', 400);
      }

      await this.spareService.cancelSparesReservedInAssetBasedOnATask(message, {});
    } catch (error) {
      Sentry.captureException(error);
      console.log(error);
    }
  }
}
