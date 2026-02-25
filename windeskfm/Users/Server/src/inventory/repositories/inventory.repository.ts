import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import {
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKeyNew,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

import { RelationName } from 'src/common/const/relation.name.enum';
import { ConfigService, registerAs } from '@nestjs/config';
import { InventoryInterface } from 'src/common/interface/inventory.interface';
import { CreateInventoryDto } from '../dto/create-inventory.dto';
import {
  RollBackUsedOfSpareDto,
  UpdateUserInventoryMaterialDto,
  UpdateUserInventoryReservedUsedMaterialDto1,
} from '../dto/update-inventory.dto';
import { VirtualNodeCreator } from 'src/common/class/virtual.node.creator';
import { UserService } from 'src/users/services/users.service';

import * as moment from 'moment-timezone';
import { any } from 'joi';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';

@Injectable()
export class InventoryRepository implements InventoryInterface {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly virtualNodeCreator: VirtualNodeCreator,
    private readonly userService: UserService,
  ) {}

  //get inventory
  async findOne(id: number) {
    try {
      const userInventory = await this.neo4jService.findChildrensByIdAndChildrenOrLabels(
        id,
        [Neo4jLabelEnum.INVENTORY],
        {},
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [],
        RelationName.PARENT_OF,
        {},
        1,
      );

      return userInventory;
    } catch (error) {
      throw error;
    }
  }

  //create inventory (for user)
  async create(createInventoryDto: CreateInventoryDto) {
    try {
      const createdInventory = await this.neo4jService.createNode(
        {
          name: `User:${createInventoryDto.userId} Inventory`,
          isDeleted: false,
        },
        [Neo4jLabelEnum.INVENTORY],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +createInventoryDto.userId,
        [Neo4jLabelEnum.USER],
        {},
        createdInventory['identity'].low,
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
      );

      return createdInventory;
    } catch (err) {
      throw err;
    }
  }

  async getUserInventory(userId: string) {
    try {
      const userInventory = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USER],
        { referenceId: userId },
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        RelationName.PARENT_OF,
        {},
        '',
      );
      if (userInventory?.length > 0) {
        // const inventoryMaterials = await this.neo4jService.findChildrensByIdAndFilters(
        //   userInventory[0].get('children').identity.low,
        //   [Neo4jLabelEnum.INVENTORY],
        //   {},
        //   [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        //   { isDeleted: false },
        //   RelationName.STORED_IN,
        //   {},
        //   '',
        // );

        // const materialsMapped = inventoryMaterials
        //   .map((record) => ({ data: record.get('children'), relation: record.get('relation') }))
        //   .map(({ data, relation }) => {
        //     let amount = 0;
        //     const { identity, ...node } = data;
        //     const storedRel = relation.find((rel) => rel.type === 'STORED_IN');
        //     console.log(storedRel);
        //     const reservedAmount = storedRel?.properties?.reserved ?? 0;
        //     amount = storedRel.properties.amount - reservedAmount;
        //     return {
        //       ...node,
        //       id: identity.low,
        //       properties: {
        //         ...node.properties,
        //         tag: node.properties.tag.length > 0 ? node.properties.tag : [],
        //         count: ~~Number(amount),//.toFixed(0),
        //       },
        //     };
        //   });

        const decoratedData = await Promise.all(
          userInventory.map((record) => ({
            id: record.get('children').identity.low,
            labels: record.get('children').labels,
            properties: record.get('children').properties,
            //materials: materialsMapped,
          })),
        );
        //console.log(decoratedData[0])
        return decoratedData[0];
      }
      return {};
    } catch (error) {
      throw error;
    }
  }

  async getUserInventoryForResource(userId: string) {
    try {
      const userInventory = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USER],
        { referenceId: userId },
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        RelationName.PARENT_OF,
        {},
        '',
      );
      if (userInventory?.length > 0) {
        // const inventoryMaterials = await this.neo4jService.findChildrensByIdAndFilters(
        //   userInventory[0].get('children').identity.low,
        //   [Neo4jLabelEnum.INVENTORY],
        //   {},
        //   [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        //   { isDeleted: false },
        //   RelationName.STORED_IN,
        //   {},
        //   '',
        // );

        // const materialsMapped = inventoryMaterials
        //   .map((record) => ({ data: record.get('children'), relation: record.get('relation') }))
        //   .map(({ data, relation }) => {
        //     let amount = 0;
        //     const { identity, ...node } = data;
        //     const storedRel = relation.find((rel) => rel.type === 'STORED_IN');
        //     console.log(storedRel);
        //     const reservedAmount = storedRel?.properties?.reserved ?? 0;
        //     amount = storedRel.properties.amount - reservedAmount;
        //     return {
        //       ...node,
        //       id: identity.low,
        //       properties: {
        //         ...node.properties,
        //         tag: node.properties.tag.length > 0 ? node.properties.tag : [],
        //         count: ~~Number(amount),//.toFixed(0),
        //       },
        //     };
        //   });

        const decoratedData = await Promise.all(
          userInventory.map((record) => ({
            id: record.get('children').identity.low,
            labels: record.get('children').labels,
            properties: record.get('children').properties,
            //materials: materialsMapped,
          })),
        );
        // console.log(decoratedData[0])
        return decoratedData[0];
      } else {
        return {};
      }
    } catch (error) {
      throw error;
    }
  }

  async updateUserInventoryMaterials(updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto, headers) {
    try {
      console.log('users server-------------------------------------------------------');
      console.log(updateUserInventoryMaterialDto);
      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateUserInventoryMaterialDto.add)) {
        updatedMaterials = updateUserInventoryMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateUserInventoryMaterialDto.deducted;
        isAdd = false;
      }

      const ___TEMPORARY_USER_ID = isAdd // Hadi burayı YENİDEN düzelttim. 13 Temmuz 2023
        ? updateUserInventoryMaterialDto.add[0].wareHouseId || updateUserInventoryMaterialDto.wareHouseId
        : updateUserInventoryMaterialDto.deducted[0].wareHouseId || updateUserInventoryMaterialDto.wareHouseId;

      const { authorization } = headers;
      const user = await this.userService.findOne(___TEMPORARY_USER_ID, headers);
      console.log({ user });
      const userWithInventory = await this.neo4jService.findChildrensByIdAndFilters(
        user.identity.low,
        [Neo4jLabelEnum.USER],
        {},
        [Neo4jLabelEnum.INVENTORY],
        {},
        RelationName.PARENT_OF,
        {},
        1,
      );
      const userInventory = userWithInventory.map((record) => ({ node: record.get('children') }));

      const userHasInventory = userInventory.length > 0;

      let inventoryId;
      let existingMaterialNodes = [];

      if (!userHasInventory) {
        const createdInventory = await this.create({ userId: `${user.identity.low}` });
        inventoryId = createdInventory.identity.low;
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          user.identity.low,
          [Neo4jLabelEnum.USER],
          {},
          +inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          {},
          RelationName.PARENT_OF,
        );
      } else {
        //if user has inventory it might have some material attached

        inventoryId = userInventory[0]['node'].identity.low;
        const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
          +inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          {},
          '',
        );

        existingMaterialNodes = wareHouseMaterials
          .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
          .map(({ node, rel }) => {
            return {
              referenceId: node.properties.referenceId,
              nodeId: node.identity.low,
              rel,
            };
          });
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          let spareUrl = await this.configService.get('SPARE_URL');
          spareUrl = spareUrl + '/identifier' + '/' + material.id;
          const realSpareNode = await this.httpService.get(spareUrl, { authorization });

          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = +(storedInRelationProps.amount ?? 0); //~~Number(storedInRelationProps.amount).toFixed(0);
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + +(material.amount ?? 0) //~~Number(material.amount).toFixed(0)
              : currentAmount - +(material.amount ?? 0); //~~Number(material.amount)//.toFixed(0);

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +inventoryId,
              [Neo4jLabelEnum.INVENTORY],
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              {
                amount: +(newAmount ?? 0), // newAmount,toFixed(0),
                updatedAt: moment().toISOString(true),
              },
            );
          }
          //material needs to be created
          else {
            console.log('else');

            const { identity: originalMaterialId, labels: originalMaterialLabels } = realSpareNode;
            const { structure, update_timestamp, create_timestamp, id, ...materialProps } = realSpareNode.properties;
            // delete materialProps["update_timestamp"] ;
            // delete materialProps["create_timestamp"] ;

            materialProps['createdAt'] = moment().toISOString(true);
            materialProps['updatedAt'] = moment().toISOString(true);

            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: inventoryId,
                label: [Neo4jLabelEnum.INVENTORY],
              },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              {
                ...materialProps,
                referenceId: originalMaterialId.low,
                referenceLabel: originalMaterialLabels,
              },
              RelationName.STORED_IN,
              { amount: parseFloat(material.amount.toString() ?? '0.0'), updatedAt: moment().toISOString(true) },
            );
          }
        }),
      );
      return 'Success!';
    } catch (err) {
      throw err;
    }
  }

  //ok
  async updateUserInventoryMaterialsForResource(
    updateUserInventoryMaterialDto: UpdateUserInventoryMaterialDto,
    headers,
  ) {
    try {
      console.log('users server-------------------------------------------------------');
      console.log(updateUserInventoryMaterialDto);
      let updatedMaterials;
      let isAdd;
      if (Array.isArray(updateUserInventoryMaterialDto.add)) {
        updatedMaterials = updateUserInventoryMaterialDto.add;
        isAdd = true;
      } else {
        updatedMaterials = updateUserInventoryMaterialDto.deducted;
        isAdd = false;
      }

      const ___TEMPORARY_USER_ID = isAdd // Hadi burayı YENİDEN düzelttim. 13 Temmuz 2023
        ? updateUserInventoryMaterialDto.add[0]?.wareHouseId || updateUserInventoryMaterialDto.wareHouseId
        : updateUserInventoryMaterialDto.deducted[0]?.wareHouseId || updateUserInventoryMaterialDto.wareHouseId;

      const { authorization } = headers;
      const user = await this.userService.findOne(___TEMPORARY_USER_ID, headers);
      console.log({ user });
      const userWithInventory = await this.neo4jService.findChildrensByIdAndFilters(
        user.identity.low,
        [Neo4jLabelEnum.USER],
        {},
        [Neo4jLabelEnum.INVENTORY],
        {},
        RelationName.PARENT_OF,
        {},
        1,
      );
      const userInventory = userWithInventory.map((record) => ({ node: record.get('children') }));

      const userHasInventory = userInventory.length > 0;

      let inventoryId;
      let existingMaterialNodes = [];

      if (!userHasInventory) {
        const createdInventory = await this.create({ userId: `${user.identity.low}` });
        inventoryId = createdInventory.identity.low;
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          user.identity.low,
          [Neo4jLabelEnum.USER],
          {},
          +inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          {},
          RelationName.PARENT_OF,
        );
      } else {
        //if user has inventory it might have some material attached
        console.log(JSON.stringify(userInventory[0]['node']));
        inventoryId = userInventory[0]['node'].identity.low;
        const wareHouseMaterials = await this.neo4jService.findChildrensByIdAndFilters(
          +inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          {},
          '',
        );

        existingMaterialNodes = wareHouseMaterials
          .map((record) => ({ node: record.get('children'), rel: record.get('relation') }))
          .map(({ node, rel }) => {
            return {
              referenceId: node.properties.referenceId,
              nodeId: node.identity.low,
              rel,
            };
          });
      }

      await Promise.all(
        updatedMaterials.map(async (material) => {
          let resourceUrl = await this.configService.get('RESOURCE_URL');
          resourceUrl = resourceUrl + '/identifier' + '/' + material.id;
          const realResourceNode = await this.httpService.get(resourceUrl, { authorization });

          //material already exists and needs to be updated
          if (existingMaterialNodes.map((idsObj) => ~~idsObj.referenceId).includes(~~material.id)) {
            const currentMaterialRecord = existingMaterialNodes.find((node) => node.referenceId == material.id);
            const storedInRelation = currentMaterialRecord.rel.find((rel) => rel.type == RelationName.STORED_IN);
            const storedInRelationProps = storedInRelation['properties'];
            const currentAmount = +(storedInRelationProps.amount ?? 0); //~~Number(storedInRelationProps.amount).toFixed(0);
            const nodeId = currentMaterialRecord.nodeId;
            const newAmount = isAdd
              ? currentAmount + +(material.amount ?? 0) //~~Number(material.amount) //.toFixed(0)
              : currentAmount - +(material.amount ?? 0); //~~Number(material.amount)//.toFixed(0);
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +inventoryId,
              [Neo4jLabelEnum.INVENTORY],
              { isDeleted: false },
              +nodeId,
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              {},
              {
                amount: +(newAmount ?? 0), //newAmount.toFixed(0),
                updatedAt: moment().toISOString(true),
              },
            );
          }
          //material needs to be created
          else {
            console.log('else');

            const { identity: originalMaterialId, labels: originalMaterialLabels } = realResourceNode;
            const { structure, update_timestamp, create_timestamp, id, ...materialProps } = realResourceNode.properties;
            // delete materialProps["update_timestamp"] ;
            // delete materialProps["create_timestamp"] ;
            materialProps['createdAt'] = moment().toISOString(true);
            materialProps['updatedAt'] = moment().toISOString(true);

            const newNode = await this.virtualNodeCreator.createVirtualNode(
              {
                identifier: inventoryId,
                label: [Neo4jLabelEnum.INVENTORY],
              },
              [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
              {
                ...materialProps,
                referenceId: originalMaterialId.low,
                referenceLabel: originalMaterialLabels,
              },
              RelationName.STORED_IN,
              {
                //amount: +(material.amount ?? 0), //~~Number(material.amount),//.toFixed(0),
                amount: parseFloat(material.amount.toString() ?? '0.0'),
                updatedAt: moment().toISOString(true),
              },
            );
          }
        }),
      );
      return 'Success!';
    } catch (err) {
      throw err;
    }
  }

  async getUserInventorySpare(userId: string, spareId: string, realm: string, control?: boolean) {
    try {
      const userControl = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: userId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (userControl?.length == 0) {
        throw new HttpException({ message: 'User not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }

      const userInventorySpares = await this.neo4jService.findChildrensByLabelAndFiltersWithChildrenOfChildrensCriteria(
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: userId },
        [],
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [],
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, referenceId: +spareId },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
        new PaginationParams(), // this is not used but is used in neo4jService as param which not used.
      );

      const amount = userInventorySpares[0].get('relation_children')[0].properties.amount ?? 0;
      const reserved = userInventorySpares[0].get('relation_children')[0].properties.reserved ?? 0;

      let availableAmount;
      if (control != undefined && control != null && control == true) {
        availableAmount = ~~Number(amount) - (~~Number(reserved) || 0);
        userInventorySpares[0].get('relation_children')[0].properties.amount = availableAmount;
      } else if (control != undefined && control != null && control == false) {
        availableAmount = ~~Number(reserved) || 0;
        userInventorySpares[0].get('relation_children')[0].properties.amount = availableAmount;
      } else {
        userInventorySpares[0].get('relation_children')[0].properties.amount = amount - reserved; //???????????????
      }

      //userInventorySpares[0].get('relation_children')[0].properties.amount = amount - reserved;
      return userInventorySpares;
    } catch (error) {
      throw error;
    }
  }

  //ok
  async getUserInventoryResource(userId: string, resourceId: string, realm: string, control?: boolean) {
    try {
      const userControl = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: userId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (userControl?.length == 0) {
        throw new HttpException({ message: 'User not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }

      const userInventoryResources =
        await this.neo4jService.findChildrensByLabelAndFiltersWithChildrenOfChildrensCriteria(
          [Neo4jLabelEnum.USER],
          { isDeleted: false, referenceId: userId },
          [],
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [],
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +resourceId },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
          new PaginationParams(), // this is not used but is used in neo4jService as param which not used.
        );

      const amount = userInventoryResources[0].get('relation_children')[0].properties.amount ?? 0;
      const reserved = userInventoryResources[0].get('relation_children')[0].properties.reserved ?? 0;

      let availableAmount;
      if (control != undefined && control != null && control == true) {
        availableAmount = ~~Number(amount) - (~~Number(reserved) || 0);
        userInventoryResources[0].get('relation_children')[0].properties.amount = availableAmount;
      } else if (control != undefined && control != null && control == false) {
        availableAmount = ~~Number(reserved) || 0;
        userInventoryResources[0].get('relation_children')[0].properties.amount = availableAmount;
      } else {
        userInventoryResources[0].get('relation_children')[0].properties.amount = amount - reserved; //???????????????
      }

      return userInventoryResources;
    } catch (error) {
      throw error;
    }
  }

  async getInventorySpares(inventoryId: number, header) {
    try {
      const { authorization, realm } = header;
      const invenToryControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +inventoryId,
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (invenToryControl?.length == 0) {
        throw new HttpException({ message: 'Inventory not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }

      const userInventorySpares = await this.neo4jService.findChildrensByIdAndFilters(
        +inventoryId,
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      const url = (await this.configService.get('SPARE_URL')) + '/identifier';
      const result = [];
      // const result = await Promise.all(userInventorySpares.map(async (node) => {
      //   const spareDetail = await this.httpService.get(url+'/'+node.get('children').properties.referenceId, {authorization});
      //   return {id: spareDetail.identity.low, labels: spareDetail.labels, ...spareDetail.properties  };
      // }),
      // );

      for (let i = 0; i < userInventorySpares.length; i++) {
        const spareDetail = await this.httpService.get(
          url + '/' + userInventorySpares[i].get('children').properties.referenceId,
          { authorization },
        );
        if (spareDetail) {
          const currentAmount = +(userInventorySpares[i].get('relation')[0].properties.amount ?? 0);
          const reservedAmount = +(userInventorySpares[i].get('relation')[0].properties.reserved ?? 0);
          const usableAmount = currentAmount - reservedAmount;

          spareDetail.properties.referenceId = userInventorySpares[i].get('children').properties.referenceId;

          result.push({
            id: spareDetail.identity.low,
            labels: spareDetail.labels,
            properties: spareDetail.properties,
            inventoryStoredInRelationShip: {
              amount: currentAmount,
              reserved: reservedAmount,
              usable: usableAmount,
              isDeleted: userInventorySpares[i].get('relation')[0].properties.isDeleted,
            },
          });
        }
      }
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getInventoryResources(inventoryId: number, header) {
    try {
      const { authorization, realm } = header;
      const invenToryControl = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +inventoryId,
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false },
        '',
      );
      if (invenToryControl?.length == 0) {
        throw new HttpException({ message: 'Inventory not found in  ' + realm }, HttpStatus.BAD_REQUEST);
      }

      const userInventoryResources = await this.neo4jService.findChildrensByIdAndFilters(
        +inventoryId,
        [Neo4jLabelEnum.INVENTORY],
        { isDeleted: false },
        [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false },
        RelationName.STORED_IN,
        { isDeleted: false },
        1,
      );
      const url = (await this.configService.get('RESOURCE_URL')) + '/identifier';
      const result = [];
      // const result = await Promise.all(userInventorySpares.map(async (node) => {
      //   const spareDetail = await this.httpService.get(url+'/'+node.get('children').properties.referenceId, {authorization});
      //   return {id: spareDetail.identity.low, labels: spareDetail.labels, ...spareDetail.properties  };
      // }),
      // );

      for (let i = 0; i < userInventoryResources.length; i++) {
        const resourceDetail = await this.httpService.get(
          url + '/' + userInventoryResources[i].get('children').properties.referenceId,
          { authorization },
        );
        if (resourceDetail) {
          const currentAmount = +(userInventoryResources[i].get('relation')[0].properties.amount ?? 0);
          const reservedAmount = +(userInventoryResources[i].get('relation')[0].properties.reserved ?? 0);
          const usableAmount = currentAmount - reservedAmount;

          resourceDetail.properties.referenceId = userInventoryResources[i].get('children').properties.referenceId;

          result.push({
            id: resourceDetail.identity.low,
            labels: resourceDetail.labels,
            properties: resourceDetail.properties,
            inventoryForResourceStoredInRelationShip: {
              amount: currentAmount,
              reserved: reservedAmount,
              usable: usableAmount,
              isDeleted: userInventoryResources[i].get('relation')[0].properties.isDeleted,
            },
          });
        }
      }
      return result;
    } catch (error) {
      throw error;
    }
  }

  async getSpareType(spareId, header) {
    try {
      const { authorization, realm } = header;

      const url = (await this.configService.get('SPARE_URL')) + '/identifier/type';

      const spareType = await this.httpService.get(url + '/' + spareId, { authorization });
      return { id: spareType.id, labels: spareType.labels, properties: spareType.properties };
    } catch (error) {
      throw error;
    }
  }
  async getResourceType(resourceId, header) {
    try {
      const { authorization, realm } = header;

      const url = (await this.configService.get('RESOURCE_URL')) + '/identifier/type';

      const resourceType = await this.httpService.get(url + '/' + resourceId, { authorization });
      return { id: resourceType.id, labels: resourceType.labels, properties: resourceType.properties };
    } catch (error) {
      throw error;
    }
  }

  async getMeasurmentUnit(typeId, header) {
    try {
      const { authorization, realm, language } = header;
      const url = (await this.configService.get('SPARE_URL')) + '/identifier/type/measurmentUnit';
      const typeMeasurmentUnit = await this.httpService.get(url + '/' + typeId, { authorization, language });
      return {
        id: typeMeasurmentUnit.id,
        labels: typeMeasurmentUnit.labels,
        properties: typeMeasurmentUnit.properties,
      };
    } catch (error) {
      throw error;
    }
  }

  async getMeasurmentUnitForResource(typeId, header) {
    try {
      const { authorization, realm, language } = header;
      const url = (await this.configService.get('RESOURCE_URL')) + '/identifier/type/measurmentUnit';
      const typeMeasurmentUnit = await this.httpService.get(url + '/' + typeId, { authorization, language });
      return {
        id: typeMeasurmentUnit.id,
        labels: typeMeasurmentUnit.labels,
        properties: typeMeasurmentUnit.properties,
      };
    } catch (error) {
      throw error;
    }
  }

  // async getUserInventorySpareForCertainFallOut(userId: string, spareId: string, taskId: string, realm: string) {
  //   try {
  //    const userControl = await this.neo4jService.findChildrensByLabelsAndFilters(
  //      [Neo4jLabelEnum.USERS],
  //      {isDeleted:false, realm},
  //      [Neo4jLabelEnum.USER],
  //      {isDeleted:false, referenceId: userId},
  //      RelationName.PARENT_OF,
  //      {isDeleted:false},
  //      1
  //    )
  //    if (userControl?.length == 0) {
  //      throw new HttpException({message:'User not found in  '+realm}, HttpStatus.BAD_REQUEST)
  //    }

  //    const userInventorySpares = await this.neo4jService.findChildrensByLabelAndFiltersWithChildrenOfChildrensCriteria(
  //      [Neo4jLabelEnum.USER],
  //      {isDeleted:false, referenceId:userId},
  //      [],
  //      [Neo4jLabelEnum.INVENTORY],
  //      {isDeleted:false},
  //      [],
  //      [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //      {isDeleted:false, referenceId:spareId},
  //      [],
  //      RelationName.PARENT_OF,
  //      {isDeleted:false},
  //      1,
  //      RelationName.STORED_IN,
  //      {isDeleted:false},
  //      1,
  //      new PaginationParams()    // this is not used but is used in neo4jService as param which not used.
  //    );
  //    let totalReservedAmountFromStoredIn = +(userInventorySpares[0].get('relation_children')[0].properties.reserved ?? 0);
  //    let totalAmountFromStoredIn = +(userInventorySpares[0].get('relation_children')[0].properties.amount ?? 0);
  //    const reservedAmounts = await this.neo4jService.findChildrensByIdAndFilters(
  //         userInventorySpares[0].get('children').identity.low,
  //         userInventorySpares[0].get('children').labels,
  //         {isDeleted:false},
  //         [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //         {isDeleted:false, referenceId: spareId},
  //         RelationName.USEDSPAREOF,
  //         {isDeleted:false, hasApproved:false, taskId: +taskId},
  //         1
  //       );
  //    let totalReservedAmountFromUsedSpare = 0;
  //    if (reservedAmounts && reservedAmounts?.length > 0) {
  //           for (let j=0; j<reservedAmounts.length; j++) {
  //             totalReservedAmountFromUsedSpare += +(reservedAmounts[j].get('relation')[0].properties.reserved ?? 0);
  //           }
  //     }

  //    if (totalReservedAmountFromStoredIn >= totalReservedAmountFromUsedSpare || totalReservedAmountFromStoredIn < totalReservedAmountFromUsedSpare)   {
  //        return userInventorySpares;
  //    }
  //    else  {

  //    }

  //    let amount = (userInventorySpares[0].get('relation_children')[0].properties.amount ?? 0);
  //    let reserved = (userInventorySpares[0].get('relation_children')[0].properties.reserved ?? 0);
  //    userInventorySpares[0].get('relation_children')[0].properties.amount = amount - reserved;
  //    return userInventorySpares

  //    // userInventorySpares.forEach((userInventorySpare) =>{
  //    //   const reservedAmounts = await this.neo4jService.findChildrensByIdAndFilters(
  //    //     userInventorySpare.get('children').identity.low,
  //    //     userInventorySpare.get('children').labels,
  //    //     {isDeleted:false},
  //    //     [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //    //     {isDeleted:false, referenceId: spareId},
  //    //     RelationName.USEDSPAREOF,
  //    //     {isDeleted:false, hasApproved:false, taskId: +taskId},
  //    //     1
  //    //   );
  //    //   let totalReservedAmount = 0;
  //    //   if (reservedAmounts && reservedAmounts?.length > 0) {
  //    //     for (let j=0; j<reservedAmounts.length; j++) {
  //    //       totalReservedAmount += +(reservedAmounts[j].get('relation')[0].properties.reserved ?? 0);
  //    //     }
  //    //   }
  //    //   totalReservedAmount = +(userInventorySpare.get('relation_children')[0].properties.reserved ?? 0); // - totalReservedAmount;

  //    // });

  //    // return userInventorySparesWithAmount1;
  //    }
  //    catch(error) {
  //      throw error
  //    }
  //  }

  async addUpdateUsedSpareOfRelation(
    updateUserInventoryReservedUsedMaterialDto1: UpdateUserInventoryReservedUsedMaterialDto1,
  ) {
    try {
      const userControl = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm: updateUserInventoryReservedUsedMaterialDto1.realm },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: updateUserInventoryReservedUsedMaterialDto1.userId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (userControl?.length == 0) {
        throw new HttpException(
          { message: 'User not found in  ' + updateUserInventoryReservedUsedMaterialDto1.realm },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (updateUserInventoryReservedUsedMaterialDto1.operationType == 'reserved') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +updateUserInventoryReservedUsedMaterialDto1.spareId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );
        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.USEDSPAREOF,
          { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low.toString(),
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDSPAREOF,
            {
              isDeleted: false,
              reserved: updateUserInventoryReservedUsedMaterialDto1.amount,
              used: 0,
              taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId,
              hasApproved: false,
            },
          );
        } else {
          const oldReservedAmount = spareNode[0].get('relation')[0].properties.reserved;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDSPAREOF,
            { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
            { reserved: +oldReservedAmount + +updateUserInventoryReservedUsedMaterialDto1.amount },
            RelationDirection.RIGHT,
          );
        }
        let oldReservedAmountInStoredIn = 0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          oldReservedAmountInStoredIn = sprNode[0].get('relation')[0].properties.reserved;
        }
        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: +oldReservedAmountInStoredIn + +updateUserInventoryReservedUsedMaterialDto1.amount },
        );
      } else if (updateUserInventoryReservedUsedMaterialDto1.operationType == 'used') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +updateUserInventoryReservedUsedMaterialDto1.spareId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.USEDSPAREOF,
          { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low,
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDSPAREOF,
            {
              isDeleted: false,
              used: updateUserInventoryReservedUsedMaterialDto1.amount,
              reserved: updateUserInventoryReservedUsedMaterialDto1.amount,
              taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId,
              hasApproved: true,
            },
          );
        } else {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDSPAREOF,
            { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
            { used: updateUserInventoryReservedUsedMaterialDto1.amount, hasApproved: true },
            RelationDirection.RIGHT,
          );
        }
        let reservedStoredIn = 0;
        let newAmount = 0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          reservedStoredIn =
            sprNode[0].get('relation')[0].properties.reserved - updateUserInventoryReservedUsedMaterialDto1.amount;
        }
        if (sprNode[0].get('relation')[0].properties.amount) {
          newAmount =
            +sprNode[0].get('relation')[0].properties.amount - +updateUserInventoryReservedUsedMaterialDto1.amount;
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: +reservedStoredIn, amount: newAmount },
          RelationDirection.RIGHT,
        );
      }
    } catch (error) {
      throw error;
    }
  }

  //ok
  async addUpdateUsedResourceOfRelation(
    updateUserInventoryReservedUsedMaterialDto1: UpdateUserInventoryReservedUsedMaterialDto1,
  ) {
    try {
      const userControl = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm: updateUserInventoryReservedUsedMaterialDto1.realm },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: updateUserInventoryReservedUsedMaterialDto1.userId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      if (userControl?.length == 0) {
        throw new HttpException(
          { message: 'User not found in' + updateUserInventoryReservedUsedMaterialDto1.realm },
          HttpStatus.BAD_REQUEST,
        );
      }

      if (updateUserInventoryReservedUsedMaterialDto1.operationType == 'reserved') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +updateUserInventoryReservedUsedMaterialDto1.resourceId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );
        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.USEDRESOURCESOF,
          { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low.toString(),
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDRESOURCESOF,
            {
              isDeleted: false,
              reserved: updateUserInventoryReservedUsedMaterialDto1.amount,
              used: 0,
              taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId,
              hasApproved: false,
            },
          );
        } else {
          const oldReservedAmount = spareNode[0].get('relation')[0].properties.reserved;
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDRESOURCESOF,
            { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
            { reserved: +oldReservedAmount + +updateUserInventoryReservedUsedMaterialDto1.amount },
            RelationDirection.RIGHT,
          );
        }
        let oldReservedAmountInStoredIn = 0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          oldReservedAmountInStoredIn = sprNode[0].get('relation')[0].properties.reserved;
        }
        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          {
            reserved:
              parseFloat(oldReservedAmountInStoredIn?.toString() ?? '0.0') +
              parseFloat(updateUserInventoryReservedUsedMaterialDto1?.amount?.toString() ?? '0.0'),
          },
        );
      } else if (updateUserInventoryReservedUsedMaterialDto1.operationType == 'used') {
        const sprNode = await this.neo4jService.findChildrensByIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, referenceId: +updateUserInventoryReservedUsedMaterialDto1.resourceId },
          RelationName.STORED_IN,
          { isDeleted: false },
          1,
        );

        const spareNode = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.USEDRESOURCESOF,
          { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
          1,
          sprNode[0].get('children').identity.low,
        );
        if (spareNode?.length == 0) {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDRESOURCESOF,
            {
              isDeleted: false,
              used: updateUserInventoryReservedUsedMaterialDto1.amount,
              reserved: updateUserInventoryReservedUsedMaterialDto1.amount,
              taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId,
              hasApproved: true,
            },
          );
        } else {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
            [Neo4jLabelEnum.INVENTORY],
            { isDeleted: false },
            sprNode[0].get('children').identity.low,
            [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USEDRESOURCESOF,
            { isDeleted: false, hasApproved: false, taskId: +updateUserInventoryReservedUsedMaterialDto1.taskId },
            { used: updateUserInventoryReservedUsedMaterialDto1.amount, hasApproved: true },
            RelationDirection.RIGHT,
          );
        }
        let reservedStoredIn = 0;
        let newAmount = 0;
        if (sprNode[0].get('relation')[0].properties.reserved) {
          reservedStoredIn =
            sprNode[0].get('relation')[0].properties.reserved - updateUserInventoryReservedUsedMaterialDto1.amount;
        }
        if (sprNode[0].get('relation')[0].properties.amount) {
          newAmount =
            parseFloat(sprNode[0].get('relation')[0].properties.amount?.toString() ?? '0.0') -
            parseFloat(updateUserInventoryReservedUsedMaterialDto1.amount?.toString() ?? '0.0');
        }

        await this.neo4jService.updateRelationByIdWithRelationNameAndWithNoRelationCreationFilters(
          +updateUserInventoryReservedUsedMaterialDto1.inventoryId,
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          sprNode[0].get('children').identity.low,
          [Neo4jLabelEnum.RESOURCE, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false },
          RelationName.STORED_IN,
          { isDeleted: false },
          { reserved: +reservedStoredIn, amount: newAmount },
          RelationDirection.RIGHT,
        );
      }
    } catch (error) {
      throw error;
    }
  }

  async rollBackUsedOfSpare(rollBackUsedOfSpareDto: RollBackUsedOfSpareDto, realm) {
    try {
      const userNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.USERS],
        { isDeleted: false, realm },
        [Neo4jLabelEnum.USER],
        { isDeleted: false, referenceId: rollBackUsedOfSpareDto.userId },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (userNode?.length > 0) {
        const inventory = await this.neo4jService.findChildrensByIdAndFilters(
          userNode[0].get('children').identity.low,
          userNode[0].get('children').labels,
          { isDeleted: false },
          [Neo4jLabelEnum.INVENTORY],
          { isDeleted: false },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        if (inventory?.length > 0) {
          const spareVirtual = await this.neo4jService.findChildrensByIdAndFilters(
            inventory[0].get('children').identity.low,
            inventory[0].get('children').labels,
            { isDeleted: false },
            [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, referenceId: +rollBackUsedOfSpareDto.spareId },
            RelationName.USEDSPAREOF,
            { isDeleted: false, taskId: +rollBackUsedOfSpareDto.taskId },
            1,
          );
          if (spareVirtual?.length > 0) {
            // await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            //   inventory[0].get('children').identity.low,
            //   inventory[0].get('children').labels,
            //   {isDeleted:false},
            //   spareVirtual[0].get('children').identity.low,
            //   [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
            //   {isDeleted:false},
            //   RelationName.USEDSPAREOF,
            //   {isDeleted:false,  hasApproved: false , taskId:+rollBackUsedOfSpareDto.taskId},
            //   {hasApproved: true },
            //   RelationDirection.RIGHT

            // );

            const spareVirtualStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
              inventory[0].get('children').identity.low,
              inventory[0].get('children').labels,
              { isDeleted: false },
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, referenceId: +rollBackUsedOfSpareDto.spareId },
              RelationName.STORED_IN,
              { isDeleted: false },
              1,
            );
            let newReserved = 0;

            if (
              spareVirtualStoredIn?.length > 0 &&
              spareVirtualStoredIn[0].get('relation')[0].properties.reserved &&
              +spareVirtualStoredIn[0].get('relation')[0].properties.reserved > 0
            ) {
              newReserved =
                parseFloat(spareVirtualStoredIn[0].get('relation')[0]?.properties?.reserved?.toString() ?? '0.0') -
                parseFloat(spareVirtual[0].get('relation')[0].properties.reserved?.toString() ?? '0.0');
            }

            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              inventory[0].get('children').identity.low,
              inventory[0].get('children').labels,
              { isDeleted: false },
              spareVirtual[0].get('children').identity.low,
              [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false },
              RelationName.STORED_IN,
              { isDeleted: false },
              { reserved: newReserved },
              RelationDirection.RIGHT,
            );
          }
        }
        return 'success';
      }
    } catch (error) {
      return error;
    }
  }

  // RESOUCE a göre düzenlenecek  rollBackUsedOfResource

  // async rollBackUsedOfResource(rollBackUsedOfSpareDto: RollBackUsedOfSpareDto, realm) {
  //   try {
  //     const userNode = await this.neo4jService.findChildrensByLabelsAndFilters(
  //       [Neo4jLabelEnum.USERS],
  //       { isDeleted: false, realm },
  //       [Neo4jLabelEnum.USER],
  //       { isDeleted: false, referenceId: rollBackUsedOfSpareDto.userId },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false },
  //       1,
  //     );

  //     if (userNode?.length > 0) {
  //       const inventory = await this.neo4jService.findChildrensByIdAndFilters(
  //         userNode[0].get('children').identity.low,
  //         userNode[0].get('children').labels,
  //         { isDeleted: false },
  //         [Neo4jLabelEnum.INVENTORY],
  //         { isDeleted: false },
  //         RelationName.PARENT_OF,
  //         { isDeleted: false },
  //         1,
  //       );

  //       if (inventory?.length > 0) {
  //         const spareVirtual = await this.neo4jService.findChildrensByIdAndFilters(
  //           inventory[0].get('children').identity.low,
  //           inventory[0].get('children').labels,
  //           { isDeleted: false },
  //           [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //           { isDeleted: false, referenceId: rollBackUsedOfSpareDto.spareId },
  //           RelationName.USEDSPAREOF,
  //           { isDeleted: false, taskId: +rollBackUsedOfSpareDto.taskId },
  //           1,
  //         );
  //         if (spareVirtual?.length > 0) {
  //           // await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
  //           //   inventory[0].get('children').identity.low,
  //           //   inventory[0].get('children').labels,
  //           //   {isDeleted:false},
  //           //   spareVirtual[0].get('children').identity.low,
  //           //   [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //           //   {isDeleted:false},
  //           //   RelationName.USEDSPAREOF,
  //           //   {isDeleted:false,  hasApproved: false , taskId:+rollBackUsedOfSpareDto.taskId},
  //           //   {hasApproved: true },
  //           //   RelationDirection.RIGHT

  //           // );

  //           const spareVirtualStoredIn = await this.neo4jService.findChildrensByIdAndFilters(
  //             inventory[0].get('children').identity.low,
  //             inventory[0].get('children').labels,
  //             { isDeleted: false },
  //             [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //             { isDeleted: false, referenceId: rollBackUsedOfSpareDto.spareId },
  //             RelationName.STORED_IN,
  //             { isDeleted: false },
  //             1,
  //           );
  //           let newReserved = 0;

  //           if (
  //             spareVirtualStoredIn?.length > 0 &&
  //             spareVirtualStoredIn[0].get('relation')[0].properties.reserved &&
  //             +spareVirtualStoredIn[0].get('relation')[0].properties.reserved > 0
  //           ) {
  //             newReserved =
  //               +spareVirtualStoredIn[0].get('relation')[0].properties.reserved -
  //                 +spareVirtual[0].get('relation')[0].properties.reserved ?? 0;
  //           }

  //           await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
  //             inventory[0].get('children').identity.low,
  //             inventory[0].get('children').labels,
  //             { isDeleted: false },
  //             spareVirtual[0].get('children').identity.low,
  //             [Neo4jLabelEnum.SPARE, Neo4jLabelEnum.VIRTUAL],
  //             { isDeleted: false },
  //             RelationName.STORED_IN,
  //             { isDeleted: false },
  //             { reserved: newReserved },
  //             RelationDirection.RIGHT,
  //           );
  //         }
  //       }
  //       return 'success';
  //     }
  //   } catch (error) {
  //     return error;
  //   }
  // }
}
