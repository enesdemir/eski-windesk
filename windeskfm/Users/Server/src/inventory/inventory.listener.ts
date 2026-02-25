import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers, UseFilters } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

import { CustomRpcExceptionFilter } from '@signumtte/ifmcommon/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { NODE_NOT_FOUND_IN_REALM } from 'src/common/const/custom.user.error';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('inventoryListener')
@Unprotected()
export class InventoryListenerController {
  constructor(private readonly neo4jService: Neo4jService, private readonly httpService: HttpService) {}

  @EventPattern('deleteRelationOfSpare')
  async deleteVirtualNodeOfComponentListener(@Payload() message, @Headers('realm') realm) {
    try {
      if (!message?.userId || !message?.spareId || !message?.taskId || !message?.amount) {
        throw new HttpException('Ex-compnent or reference id is not provided by service', 400);
      }

      //inventory Node
      const inventory = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: message.userId },
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (inventory?.length > 0) {
        const spare = await this.neo4jService.findChildrensByIdAndFilters(
          inventory[0].get('children').identity.low,
          inventory[0].get('children').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +message.spareId },
          RelationName.USEDSPAREOF,
          { isDeleted: false, taskId: +message.taskId },
          1,
        );
        if (spare?.length > 0) {
          let newUsedSpare =
            parseFloat(spare[0].get('relation')[0].properties?.reserved?.toString() ?? '0.0') -
            parseFloat(message.amount.toString() ?? '0.0');

          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            inventory[0].get('children').identity.low,
            inventory[0].get('children').labels,
            { isDeleted: false },
            spare[0].get('children').identity.low,
            spare[0].get('children').labels,
            { isDeleted: false },
            RelationName.USEDSPAREOF,
            { isDeleted: false },
            newUsedSpare > 0.0 ? { reserved: newUsedSpare } : { reserved: newUsedSpare, isDeleted: true },
            RelationDirection.RIGHT,
          );

          const spareStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
            inventory[0].get('children').identity.low,
            inventory[0].get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, referenceId: +message.spareId },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );
          if (spareStoredIn?.length > 0) {
            if (
              spareStoredIn[0].get('relation')[0].properties.reserved &&
              parseFloat(spareStoredIn[0].get('relation')[0].properties.reserved.toString() ?? '0.0') > 0.0
            ) {
              let oldStoredInReserved = parseFloat(
                spareStoredIn[0].get('relation')[0].properties.reserved.toString() ?? '0.0',
              );

              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                inventory[0].get('children').identity.low,
                inventory[0].get('children').labels,
                { isDeleted: false },
                spare[0].get('children').identity.low,
                spare[0].get('children').labels,
                { isDeleted: false },
                RelationName.STORED_IN,
                { isDeleted: false },
                { reserved: oldStoredInReserved - parseFloat(message.amount.toString() ?? '0.0') },
                RelationDirection.RIGHT,
              );
            }
          }
        } else {
          NODE_NOT_FOUND_IN_REALM('spare');
        }
      } else {
        NODE_NOT_FOUND_IN_REALM('inventory');
      }
    } catch (error) {
      throw error;
    }
  }

  @EventPattern('deleteRelationOfResource')
  async deleteVirtualResourceOfInventoryListener(@Payload() message, @Headers('realm') realm) {
    try {
      if (!message?.userId || !message?.resourceId || !message?.taskId || !message?.amount) {
        throw new HttpException('Ex-compnent or reference id is not provided by service', 400);
      }

      //inventory Node
      const inventory = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: message.userId },
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (inventory?.length > 0) {
        const resource = await this.neo4jService.findChildrensByIdAndFilters(
          inventory[0].get('children').identity.low,
          inventory[0].get('children').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +message.resourceId },
          RelationName.USEDRESOURCESOF,
          { isDeleted: false, taskId: +message.taskId },
          1,
        );
        if (resource?.length > 0) {
          let newUsedResource =
            parseFloat(resource[0].get('relation')[0].properties.reserved.toString() ?? '0.0') -
            parseFloat(message.amount.toString() ?? '0.0');

          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            inventory[0].get('children').identity.low,
            inventory[0].get('children').labels,
            { isDeleted: false },
            resource[0].get('children').identity.low,
            resource[0].get('children').labels,
            { isDeleted: false },
            RelationName.USEDRESOURCESOF,
            { isDeleted: false },
            newUsedResource > 0.0 ? { reserved: newUsedResource } : { reserved: newUsedResource, isDeleted: true },
            RelationDirection.RIGHT,
          );

          const resourceStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
            inventory[0].get('children').identity.low,
            inventory[0].get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, referenceId: +message.resourceId },
            RelationName.STORED_IN,
            { isDeleted: false },
            1,
          );
          if (resourceStoredIn?.length > 0) {
            if (
              resourceStoredIn[0].get('relation')[0].properties.reserved &&
              parseFloat(resourceStoredIn[0].get('relation')[0].properties.reserved.toString() ?? '0.0') > 0.0
            ) {
              let oldStoredInReserved = parseFloat(
                resourceStoredIn[0].get('relation')[0].properties.reserved.toString() ?? '0.0',
              );

              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                inventory[0].get('children').identity.low,
                inventory[0].get('children').labels,
                { isDeleted: false },
                resource[0].get('children').identity.low,
                resource[0].get('children').labels,
                { isDeleted: false },
                RelationName.STORED_IN,
                { isDeleted: false },
                { reserved: oldStoredInReserved - parseFloat(message.amount.toString() ?? '0.0') },
                RelationDirection.RIGHT,
              );
            }
          }
        } else {
          NODE_NOT_FOUND_IN_REALM('spare');
        }
      } else {
        NODE_NOT_FOUND_IN_REALM('inventory');
      }
    } catch (error) {
      throw error;
    }
  }
}
