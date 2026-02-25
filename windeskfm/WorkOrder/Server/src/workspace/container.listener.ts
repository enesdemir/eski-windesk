import { Controller, HttpException, Headers, UseFilters } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { UsersOfWorkspaceRelationName } from 'src/common/const/user.and.usergroup.enum';
import {
  workspace_not_found,
  folder_not_found,
  folder_not_found_object,
  group_not_found,
  group_not_found_object,
  project_not_found,
  project_not_found_object,
  user_not_found_in_folder,
  user_not_found_in_folder_object,
  user_not_found_in_project,
  user_not_found_in_project_object,
  user_not_found_in_workspace,
  user_not_found_in_workspace_object,
  users_not_found_of_user_group,
  users_not_found_of_user_group_object,
  workspace_not_found_object,
  group_already_exists_in_this_workspace_object,
  group_already_exists_in_this_workspace,
  user_already_exists_in_this_workspace_group,
} from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { ContainerType } from './dto/all-workspace-user.dtos';
import { UserGroupVirtual, UserGroupVirtualOgm } from 'src/common/baseobject/virtual.node';
import { SocketTypeEnum } from 'src/common/const/socket.type.enum';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('containerListener')
@Unprotected()
export class ContainerListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly kafkaService: NestKafkaService,
  ) {}

  @EventPattern('addGroupToContainer')
  async addGroupToContainer(@Payload() message) {
    let { groupIdArr, containerId, containerType, operationalType, authorization, userId } = message;
    try {
      //  const { authorization } = header;

      const isContainerExists = await this.neo4jService.findByIdAndFiltersWithoutError(+containerId, [containerType], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!isContainerExists || isContainerExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const groupData = await this.httpService
        .get(
          `${process.env.USER_URL}/container/groups/${containerId}/${containerType}/${operationalType}?page=1&limit=1000`,
          {
            authorization,
          },
        )
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      const groupsInWs = groupData.groups.map((group) => {
        return group.id;
      });

      for (let index = 0; index < groupIdArr.length; index++) {
        if (groupsInWs.includes(groupIdArr[index])) {
        } else {
          throw new HttpException('already exist', 400);
        }
      }
      let addGroupToContainer = groupData.groups.filter((group) => {
        if (groupIdArr.includes(group.id)) {
          return group;
        }
      });
      for (let index = 0; index < addGroupToContainer.length; index++) {
        const relationType =
          containerType == ContainerType.WORKSPACE
            ? UsersOfWorkspaceRelationName.USER_GROUP
            : containerType == ContainerType.FOLDER
            ? UsersOfWorkspaceRelationName.FOLDER
            : UsersOfWorkspaceRelationName.PROJECT;

        const checkContainerUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
          +containerId,
          [containerType],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { referenceId: addGroupToContainer[index].id, isDeleted: false, isCanceled: false },
          relationType,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (!checkContainerUserGroup.length) {
          const newObject = new UserGroupVirtualOgm();
          newObject.url = `${process.env.USER_URL}/groups/${addGroupToContainer[index].id}`;

          const userGroupVirtualNode = await this.neo4jService.createNode(
            {
              ...newObject,
              referenceLabel: [Neo4jLabelEnum.USER_GROUP],
              name: addGroupToContainer[index].name,
              referenceId: addGroupToContainer[index].id,
            },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            isContainerExists.identity.low,
            isContainerExists.labels,
            { isDeleted: false, isCanceled: false },
            userGroupVirtualNode.identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            relationType,
            { isDeleted: false, isCanceled: false },
          );
        } else {
          throw new HttpException(group_already_exists_in_this_workspace_object(''), 400);
        }
      }

      // socket-event
      const kafkaObject = {
        userId,
        type: SocketTypeEnum.WorkSpace_Group_Refetch,
        payload: {
          success: true,
        },
      };
      await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));

      return { success: true };
    } catch (error) {
      const kafkaobj = { groupIdArr, authorization };
      await this.kafkaService.producerSendMessage('deleteKeycloakGroup', JSON.stringify(kafkaobj));

      // socket-event
      const kafkaObject = {
        userId,
        type: SocketTypeEnum.WorkSpace_Group_Refetch,
        payload: {
          success: false,
          message:
            error.message || error.response.message || 'UNKNOWN ERROR OCCURED IN addGroupToContainer event topic',
          error: error,
        },
      };
      await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));

      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_ALREADY_EXISTS_IN_WORKSPACE) {
          group_already_exists_in_this_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error.response.message, 400);
      }
    }
  }

  @EventPattern('addUsersToContainerGroup')
  async addUsersToContainerGroup(@Payload() message) {
    try {
      const { groupId, userIdArray, containerId, containerType, authorization, userId } = message;

      const relationType =
        containerType == ContainerType.WORKSPACE
          ? UsersOfWorkspaceRelationName.USER_GROUP
          : containerType == ContainerType.FOLDER
          ? UsersOfWorkspaceRelationName.FOLDER
          : UsersOfWorkspaceRelationName.PROJECT;

      const isContainerExists = await this.neo4jService.findByIdAndFiltersWithoutError(+containerId, [containerType], {
        isDeleted: false,
        isCanceled: false,
      });

      if (isContainerExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const checkContainerUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
        +containerId,
        [containerType],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { referenceId: groupId, isDeleted: false, isCanceled: false },
        relationType,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (checkContainerUserGroup.length > 0) {
        for (let index = 0; index < userIdArray.length; index++) {
          const isUserExistsInWorkSpace = await this.neo4jService.findChildrensByIdAndFilters(
            +containerId,
            [containerType],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
            UsersOfWorkspaceRelationName.MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (isUserExistsInWorkSpace.length == 0) {
            throw new HttpException(user_not_found_in_workspace_object(''), 400);
          } else {
            const isUserExistsInWorkspaceGroup = await this.neo4jService.findChildrensByLabelsAndFilters(
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false, referenceId: groupId },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              {
                isDeleted: false,
                isCanceled: false,
                referenceId: isUserExistsInWorkSpace[0].get('children').properties.referenceId,
              },
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              1,
            );

            if (isUserExistsInWorkspaceGroup.length == 0) {
              await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
                { referenceId: groupId, key: checkContainerUserGroup[0]['_fields'][1].properties.key },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                {
                  referenceId: isUserExistsInWorkSpace[0].get('children').properties.referenceId,
                  key: isUserExistsInWorkSpace[0].get('children').properties.key,
                },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
              );
            }
          }
        }
        // socket-event
        const kafkaObject = {
          userId,
          type: SocketTypeEnum.WorkSpace_Group_Users_Refetch,
          payload: {
            success: true,
          },
        };

        await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));
      } else {
        throw new HttpException(group_not_found_object(), 404);
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE_GROUP) {
          user_already_exists_in_this_workspace_group('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
