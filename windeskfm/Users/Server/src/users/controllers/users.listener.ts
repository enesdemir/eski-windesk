import { Controller, HttpException, Headers, UseFilters, Inject } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';

import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { VirtualNode } from 'src/common/baseobject/virtual.node';
import { CreateKafkaObject } from 'src/common/const/kafka.object.type';

import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';

import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { ConfigService } from '@nestjs/config';
import { Novu } from '@novu/node';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { UserContainerService } from '../services/users.container.service';
const { JSDOM } = require('jsdom');
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { SocketTypeEnum } from 'src/common/const/socket.type.enum';
import { UserService } from '../services/users.service';
import ImageActionEnum from '../dto/image.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { UtilsService } from 'src/utils/service/utils.service';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('usersListener')
@Unprotected()
export class UsersListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly userContainerService: UserContainerService,
    private readonly configService: ConfigService,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly httpService: HttpRequestHandler,
    private readonly kafkaService: NestKafkaService,
    private readonly userService: UserService,
    private readonly utilsService: UtilsService,
  ) { }
  @EventPattern('createWareHouseRelation')
  async createAssetListener(@Payload() message) {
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

  @EventPattern('createRoleForContainer')
  async createRoleForContainerListener(@Payload() message) {
    try {
      const { containerId, containerType, header } = message;
      console.log(message);

      await this.userContainerService.createContainerRoles({ containerId, containerType }, header);
    } catch (error) {
      console.log(error);
    }
  }

  //  // remove workspace group
  //  @EventPattern('deleteWorkSpaceGroup')
  //  async deleteWorkSpaceGroup(@Payload() message) {

  //    const { groupId, workSpaceId } = message;
  //    const realm = await this.configService.get('KEYCLOAK_REALM');
  //    const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);

  //      await this.httpService.delete(url, {})
  //  }

  @EventPattern('updateWareHouseRelation')
  async updateUserListener(@Payload() message) {
    // try {
    //   if (!message?.referenceId) {
    //     throw new HttpException('id is not provided by service', 400);
    //   }
    //   const virtualObject: UpdateKafkaObject = message;
    //   const virtualNodes=await this.neo4jService.findChildrensByLabelsAndFilters(
    //     [Neo4jLabelEnum.USER],
    //     {isDeleted:false,referenceId:virtualObject.exParentId},
    //     virtualObject.virtualNodeLabels,
    //     {isDeleted:false},
    //     virtualObject.relationName,
    //     {isDeleted:false},
    //     1)
    //   const newParent= await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER],{isDeleted:false,referenceId:virtualObject.newParentId})
    //   let virtualNode;
    //   virtualNodes.forEach((item) => {
    //     if (item.get('children').properties.referenceId == virtualObject.referenceId) {
    //       virtualNode = item;
    //     }
    //   });
    //   await this.neo4jService.updateByIdAndFilter(
    //     virtualNode.get('children').identity.low,
    //     virtualNode.get('children').labels,
    //     {},
    //     [],
    //     {
    //       isDeleted: true,
    //       updatedAt: moment().toISOString(true),
    //     },
    //   );
    //   let lbls = [];
    //   virtualObject.virtualNodeLabels.forEach((item) => {
    //     if (item != 'Virtual') {
    //       lbls.push(item);
    //     }
    //   });
    //   let newVirtualNodeObject = new VirtualNode();
    //   newVirtualNodeObject['referenceId'] = virtualObject.referenceId;
    //   newVirtualNodeObject['url'] = virtualObject.url;
    //   newVirtualNodeObject['referenceLabel'] = lbls;
    //   newVirtualNodeObject['urlType'] = 'GET';
    //   const newVirtualNode = await this.neo4jService.createNode(newVirtualNodeObject, virtualObject.virtualNodeLabels);
    //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //     newParent[0].get('n').identity.low,
    //     newParent[0].get('n').labels,
    //     { isDeleted: false },
    //     newVirtualNode.identity.low,
    //     [],
    //     { isDeleted: false },
    //     virtualObject.relationName,
    //     { isDeleted: false },
    //     RelationDirection.RIGHT,
    //   );
    //   await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
    //     newParent[0].get('n').identity.low,
    //     newParent[0].get('n').labels,
    //     { isDeleted: false },
    //     newVirtualNode.identity.low,
    //     [],
    //     { isDeleted: false },
    //     RelationName.HAS_VIRTUAL_RELATION,
    //     { isDeleted: false },
    //     RelationDirection.RIGHT,
    //   );
    // } catch (error) {
    //   throw new HttpException(error,500)
    // }
  }

  @EventPattern('updateInventoryRelation')
  async createInventoryListener(@Payload() message) {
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

  @EventPattern('sendNotificationToUser')
  async sendNotification(@Payload() data) {
    const { userArray, content } = data;

    const novu = new Novu(await this.configService.get('NOVU_API_KEY'));

    for (let i = 0; i < userArray.length; i++) {
      await novu.trigger('sending-notification-select-user', {
        to: {
          subscriberId: userArray[i].id,
        },
        payload: {
          notificationContent: `${content}`,
        },
      });
    }
  }

  @EventPattern('sendNotificationToUserWithEmail')
  async sendNotificationWithEmail(@Payload() data) {
    const { userArray, content } = data;

    const novu = new Novu(await this.configService.get('NOVU_API_KEY'));

    for (let i = 0; i < userArray.length; i++) {
      await novu.trigger('offline_user_mail', {
        to: {
          subscriberId: userArray[i].id,
          email: userArray[i].email,
        },
        payload: {
          offline_mail_text: `${content}`,
        },
      });
    }
  }

  @EventPattern('deleteWorkSpaceGroup')
  async deleteWorkSpaceGroup(@Payload() message) {
    try {
      const { realm, groupId, userId } = message;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);

      // const groupForAuth = await this.httpService.get(url, { authorization });

      const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

      // socket-event
      const kafkaObject = {
        userId,
        type: SocketTypeEnum.WorkSpace_Group_Refetch,
        payload: {
          success: true,
        },
      };
      await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));

      return group;
    } catch (error) {
      throw error;
    }
  }

  @EventPattern('deleteKeycloakGroup')
  async deleteKeycloakGroup(@Payload() message) {
    try {
      const { groupIdArr } = message;
      const access_token = await this.utilsService.getAdminToken();
      console.log("deleteKeycloakGroup", "WORKED")
      for (const groupId of groupIdArr) {
        const url = await this.keycloackUrlGenerator.groupsUrlWithId(await this.configService.get('KEYCLOAK_REALM'), groupId);
        const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });
      }


    } catch (error) {
      console.log(error);
    }
  }

  @EventPattern('updateUserProperties')
  async updateUserProperties(@Payload() message) {
    try {
      const { referenceId, properties } = message;
      await this.userService.updateUserOfEmployee(referenceId, properties);
    } catch (error) {
      throw error;
    }
  }

  @EventPattern('imageActions')
  async imageActions(@Payload() message) {
    try {
      const { pid, properties, action } = message;

      switch (action) {
        case ImageActionEnum.DELETE:
          await this.userService.deleteImageOfUser(pid, properties);
          break;
        case ImageActionEnum.UPDATE:
          await this.userService.updateImageOfUser(pid, properties);
          break;
      }
    } catch (error) {
      throw error;
    }
  }



 
  @EventPattern('add_delete_user_to_from_group_according_to_request_types')
  async addUsersToGroup(@Payload() message) {
    try {
      const { userToContainerGroupsDto, header} = message;

      await this.userContainerService.usersToContainerGroups(userToContainerGroupsDto, header);
    } catch (error) {
      throw error;
    }
  }


  //  async deleteUsersFromGroup(@Payload() message) {
  //   try {
  //     const { userToContainerGroupsDto, header} = message;

  //     await this.userContainerService.usersToConta?????inerGroups(userToContainerGroupsDto, header);
  //   } catch (error) {
  //     throw error;
  //   }
  // }
}
