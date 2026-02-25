import { HttpService } from '@nestjs/axios';
import { Controller, HttpException, Headers, UseFilters } from '@nestjs/common';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import * as moment from 'moment';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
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
} from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { SocketTypeEnum } from 'src/common/const/socket.type.enum';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
@UseFilters(new CustomRpcExceptionFilter())
@Controller('workSpaceListener')
@Unprotected()
export class WorkSpaceListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpService,
    private readonly kafkaService: NestKafkaService,
  ) {}

  // delete user from workspace
  @EventPattern('deleteUserFromWorkspace')
  async deleteUserFromWorkspace(@Payload() message) {
    const { userIdArray, workSpaceId, header } = message;
    const { authorization } = header;
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    if (userIdArray.length == 0 || !workSpaceId) {
      return 'id or userId is not available on kafka object';
    }

    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      { isDeleted: false, isCanceled: false },
    );

    if (isWorkSpaceExists.length == 0) {
      return 'workspaceId is not available on kafka object';
    }

    for (let index = 0; index < userIdArray.length; index++) {
      const hasChild = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userIdArray[index].id, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (hasChild.length == 0) {
        return 'user_not_found_in_workspace_object';
      } else {
        const deletedNode = await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          hasChild[0]['_fields'][1].identity.low,
          hasChild[0]['_fields'][1].labels,
          {},
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );

        const defaultWorkSpace = await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          hasChild[0]['_fields'][1].identity.low,
          hasChild[0]['_fields'][1].labels,
          {},
          UsersOfWorkspaceRelationName.IS_DEFAULT,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );
      }
    }
  }

  // remove user form workspace group
  @EventPattern('deleteUsersFromWorkSpaceGroup')
  async deleteUsersFromWorkSpaceGroup(@Payload() message) {
    const { groupId, userIdArray, workSpaceId, userId } = message;
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const checkWorkSpaceUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      { isDeleted: false, isCanceled: false },
      [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
      { referenceId: groupId, isDeleted: false, isCanceled: false },
      UsersOfWorkspaceRelationName.USER_GROUP,
      { isDeleted: false, isCanceled: false },
      1,
    );

    if (checkWorkSpaceUserGroup.length == 0) {
      throw new HttpException(group_not_found_object(), 404);
    } else {
      for (let index = 0; index < userIdArray.length; index++) {
        let user = await this.neo4jService.findChildrensByLabelsAndFilters(
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (user.length > 0) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            checkWorkSpaceUserGroup[0].get('children').identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false, referenceId: groupId },
            user[0].get('children').identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
            UsersOfWorkspaceRelationName.MEMBER,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
          );
        } else {
          throw new HttpException(users_not_found_of_user_group_object(''), 400);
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
    }
  }

  // remove workspace group
  @EventPattern('deleteWorkSpaceGroup')
  async deleteWorkSpaceGroup(@Payload() message) {
    const { groupId, workSpaceId } = message;
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const hasChild = await this.neo4jService.findChildrensByIdAndFilters(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      { isDeleted: false, isCanceled: false },
      [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
      { referenceId: groupId, isDeleted: false, isCanceled: false },
      UsersOfWorkspaceRelationName.USER_GROUP,
      { isDeleted: false, isCanceled: false },
      1,
    );

    if (hasChild.length == 0) {
      throw new HttpException(group_not_found_object(), 404);
    }

    await this.neo4jService.updateByLabelAndFilter(
      [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
      { isDeleted: false, isCanceled: false, key: hasChild[0]['_fields'][1].properties.key },
      [],
      { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
    );

    let checkHasMembers = await this.neo4jService.findChildrensByIdAndFilters(
      hasChild[0]['_fields'][1].identity.low,
      hasChild[0]['_fields'][1].labels,
      {},
      [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
      { isDeleted: false, isCanceled: false },
      UsersOfWorkspaceRelationName.MEMBER,
      { isDeleted: false, isCanceled: false },
      1,
    );

    if (checkHasMembers.length > 0) {
      for (let i = 0; i < checkHasMembers.length; i++) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          hasChild[0]['_fields'][1].identity.low,
          hasChild[0]['_fields'][1].labels,
          {},
          checkHasMembers[i].get('children').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          {},
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );
      }

      // await this.neo4jService.updateNodeChildrensByIdAndFilter(
      //   hasChild[0]['_fields'][1].identity.low,
      //   hasChild[0]['_fields'][1].labels,
      //   { isDeleted:true, isCanceled:false },
      //   [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
      //   { isDeleted:false, isCanceled:false },
      //   UsersOfWorkspaceRelationName.MEMBER,
      //   { isDeleted:false, isCanceled:false },
      //   1,
      //   [],
      //   { isDeleted:true, isCanceled:false, updatedAt: moment().toISOString(true) },
      // );
    }
  }

  @EventPattern('updateGroupName')
  async updateWorkSpaceGroupName(@Payload() message) {
    const { groupName, referenceId, userId } = message;
    const isGroupExists = await this.neo4jService.findByLabelAndFilters(
      [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
      {
        isDeleted: false,
        isCanceled: false,
        referenceId,
      },
    );

    if (isGroupExists.length == 0) {
      throw new HttpException(group_not_found_object(), 404);
    } else {
      await this.neo4jService.updateByIdAndFilter(
        isGroupExists[0].get('n').identity.low,
        isGroupExists[0].get('n').labels,
        {},
        [],
        { name: groupName },
      );
    }

    // socket-event
    const kafkaObject = {
      userId,
      type: SocketTypeEnum.WorkSpace_Group_Refetch,
      payload: {
        groupName,
        referenceId,
        success: true,
      },
    };
    await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));
  }

  // * FOLDER ///

  // delete folder group
  @EventPattern('deleteUserGroupFromFolder')
  async deleteUserGroupFromFolder(@Payload() message) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const { groupId, folderId, workSpaceId, userId } = message;

    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const folder = await this.neo4jService.findByIdAndFiltersWithoutError(+folderId, [Neo4jLabelEnum.FOLDER], {
      isDeleted: false,
      isCanceled: false,
    });

    if (folder) {
      const isFolderExists = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, key: folder.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      const isGroupExistsThisFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +folderId,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false, referenceId: groupId },
        UsersOfWorkspaceRelationName.FOLDER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (isGroupExistsThisFolder) {
        await this.neo4jService.updateByIdAndFilter(
          isGroupExistsThisFolder[0]['_fields'][1].identity.low,
          isGroupExistsThisFolder[0]['_fields'][1].labels,
          {},
          isGroupExistsThisFolder[0]['_fields'][1].labels,
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );

        const groupHasUsers = await this.neo4jService.findChildrensByIdAndFilters(
          isGroupExistsThisFolder[0]['_fields'][1].identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: true, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (groupHasUsers.length > 0) {
          for (let index = 0; index < groupHasUsers.length; index++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              isGroupExistsThisFolder[0]['_fields'][1].identity.low,
              isGroupExistsThisFolder[0]['_fields'][1].labels,
              {},
              groupHasUsers[index].get('children').identity.low,
              groupHasUsers[index].get('children').labels,
              {},
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );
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
      } else {
        throw new HttpException(group_not_found_object(), 404);
      }
    }
  }

  // delete user from folder
  @EventPattern('deleteUsersFromFolder')
  async deleteUsersFromFolder(@Payload() message) {
    const { folderId, workSpaceId, userIdArray } = message;
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const folder = await this.neo4jService.findByIdAndFiltersWithoutError(+folderId, [Neo4jLabelEnum.FOLDER], {
      isDeleted: false,
      isCanceled: false,
    });

    if (folder) {
      const isFolderExists = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, key: folder.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      for (let index = 0; index < userIdArray.length; index++) {
        const isUserExistsThisFolder = await this.neo4jService.findChildrensByIdAndFilters(
          +folderId,
          [Neo4jLabelEnum.FOLDER],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (isUserExistsThisFolder) {
          // delete user from folder
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            isUserExistsThisFolder[0]['_fields'][0].identity.low,
            isUserExistsThisFolder[0]['_fields'][0].labels,
            { isDeleted: false, isCanceled: false },
            isUserExistsThisFolder[0]['_fields'][1].identity.low,
            isUserExistsThisFolder[0]['_fields'][1].labels,
            {},
            UsersOfWorkspaceRelationName.USER,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
          );
        } else {
          throw new HttpException(user_not_found_in_folder_object(''), 404);
        }
      }
    }
  }
  // delete user from folder group
  @EventPattern('deleteUsersFromFolderGroup')
  async deleteUsersFromFolderGroup(@Payload() message) {
    const { groupId, workSpaceId: folderId, userIdArray, userId } = message;

    // const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(+workSpaceId, [Neo4jLabelEnum.WORK_SPACE], {
    //   isDeleted:false, isCanceled:false,
    // });

    // if (isWorkSpaceExists.length == 0) {
    //   throw new HttpException(workspace_not_found_object(""), 404);
    // }

    const folder = await this.neo4jService.findByIdAndFiltersWithoutError(+folderId, [Neo4jLabelEnum.FOLDER], {
      isDeleted: false,
      isCanceled: false,
    });

    if (folder.length == 0) {
      throw new HttpException(folder_not_found_object(''), 404);
    }
    const group = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP], {
      referenceId: groupId,
      isDeleted: false,
      isCanceled: false,
    });

    if (group.length == 0) {
      throw new HttpException(group_not_found_object(), 404);
    }

    // let isGroupExistsThisFolder = await this.neo4jService.findChildrensByIdAndFilters(
    //   +folderId,
    //   [Neo4jLabelEnum.FOLDER],
    //   { isDeleted:false, isCanceled:false },
    //   [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
    //   { referenceId: groupId, isDeleted:false, isCanceled:false },
    //   UsersOfWorkspaceRelationName.FOLDER,
    //   { isDeleted:false, isCanceled:false },
    //   1
    // )

    // if (isGroupExistsThisFolder) {

    for (let index = 0; index < userIdArray.length; index++) {
      let findUser = await this.neo4jService.findChildrensByIdAndFilters(
        group[0].get('n').identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (findUser && findUser.length > 0) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          group[0].get('n').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          findUser[0].get('children').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false },
        );
      } else {
        throw new HttpException(users_not_found_of_user_group_object(''), 404);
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

    // }
  }

  //* PROJECT

  // delete project group
  @EventPattern('deleteUserGroupFromProject')
  async deleteUserGroupFromProject(@Payload() message) {
    const { groupId, projectId, workSpaceId, userId } = message;
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const project = await this.neo4jService.findByIdAndFiltersWithoutError(+projectId, [Neo4jLabelEnum.PROJECT], {
      isDeleted: false,
      isCanceled: false,
    });

    if (project) {
      const isProjectExists = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, key: project.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      const isGroupExistsThisProject = await this.neo4jService.findChildrensByIdAndFilters(
        +projectId,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false, referenceId: groupId },
        UsersOfWorkspaceRelationName.PROJECT,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (isGroupExistsThisProject) {
        await this.neo4jService.updateByIdAndFilter(
          isGroupExistsThisProject[0]['_fields'][1].identity.low,
          isGroupExistsThisProject[0]['_fields'][1].labels,
          {},
          isGroupExistsThisProject[0]['_fields'][1].labels,
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );

        const groupHasUsers = await this.neo4jService.findChildrensByIdAndFilters(
          isGroupExistsThisProject[0]['_fields'][1].identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: true, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (groupHasUsers.length > 0) {
          for (let index = 0; index < groupHasUsers.length; index++) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              isGroupExistsThisProject[0]['_fields'][1].identity.low,
              isGroupExistsThisProject[0]['_fields'][1].labels,
              {},
              groupHasUsers[index].get('children').identity.low,
              groupHasUsers[index].get('children').labels,
              {},
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );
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
      } else {
        throw new HttpException(group_not_found_object(), 404);
      }
    }
  }

  // delete user from project
  @EventPattern('deleteUsersFromProject')
  async deleteUsersFromProject(@Payload() message) {
    const { projectId, workSpaceId, userIdArray } = message;

    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
      +workSpaceId,
      [Neo4jLabelEnum.WORK_SPACE],
      {
        isDeleted: false,
        isCanceled: false,
      },
    );

    if (isWorkSpaceExists.length == 0) {
      throw new HttpException(workspace_not_found_object(''), 404);
    }

    const project = await this.neo4jService.findByIdAndFiltersWithoutError(+projectId, [Neo4jLabelEnum.PROJECT], {
      isDeleted: false,
      isCanceled: false,
    });

    if (project) {
      const isProjectExists = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, key: project.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      for (let index = 0; index < userIdArray.length; index++) {
        const isUserExistsThisProject = await this.neo4jService.findChildrensByIdAndFilters(
          +projectId,
          [Neo4jLabelEnum.PROJECT],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (isUserExistsThisProject) {
          const deletedNode = await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            isUserExistsThisProject[0]['_fields'][0].identity.low,
            isUserExistsThisProject[0]['_fields'][0].labels,
            { isDeleted: false, isCanceled: false },
            isUserExistsThisProject[0]['_fields'][1].identity.low,
            isUserExistsThisProject[0]['_fields'][1].labels,
            {},
            UsersOfWorkspaceRelationName.USER,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
          );
        } else {
          throw new HttpException(user_not_found_in_project_object(''), 404);
        }
      }
    }
  }

  // delete user from folder group
  @EventPattern('deleteUsersFromProjectGroup')
  async deleteUsersFromProjectGroup(@Payload() message) {
    const { groupId, workSpaceId: projectId, userIdArray, userId } = message;

    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    // const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(+workSpaceId, [Neo4jLabelEnum.WORK_SPACE], {
    //   isDeleted:false, isCanceled:false,
    // });

    // if (isWorkSpaceExists.length == 0) {
    //   throw new HttpException(workspace_not_found_object(""), 404);
    // }

    const project = await this.neo4jService.findByIdAndFiltersWithoutError(+projectId, [Neo4jLabelEnum.PROJECT], {
      isDeleted: false,
      isCanceled: false,
    });

    if (project.length == 0) {
      throw new HttpException(project_not_found_object(''), 404);
    }
    const group = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP], {
      referenceId: groupId,
      isDeleted: false,
      isCanceled: false,
    });

    if (group.length == 0) {
      throw new HttpException(group_not_found_object(), 404);
    }

    // let isGroupExistsThisProject = await this.neo4jService.findChildrensByIdAndFilters(
    //   +projectId,
    //   [Neo4jLabelEnum.PROJECT],
    //   { isDeleted:false, isCanceled:false },
    //   [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
    //   { referenceId: groupId, isDeleted:false, isCanceled:false },
    //   UsersOfWorkspaceRelationName.PROJECT,
    //   { isDeleted:false, isCanceled:false },
    //   1
    // )

    //if (isGroupExistsThisProject) {

    for (let index = 0; index < userIdArray.length; index++) {
      let findUser = await this.neo4jService.findChildrensByIdAndFilters(
        group[0].get('n').identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (findUser.length > 0) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          group[0].get('n').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          findUser[0].get('children').identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index] },
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );
      } else {
        throw new HttpException(users_not_found_of_user_group_object(''), 404);
      }

      // }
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
  }
}
