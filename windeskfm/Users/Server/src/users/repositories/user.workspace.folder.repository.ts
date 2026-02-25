import { log } from 'console';
import { HttpException, Inject, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import { UserFunctionInterface, UserWorkSpaceFolderFunctionInterface } from 'src/common/interface/user.func.interface';
import { has_no_permission } from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { UpdateUserGroupDto, UserIdDto } from '../dto/create-user.dto';
import { UserForNeo4j } from '../entities/user.entity';
import { folder_not_found, folder_not_found_in_workspace, group_not_found, group_not_found_object, main_node_not_found, main_node_not_found_object, role_not_found, role_not_found_object, user_already_exists_in_this_folder, user_node_not_found, user_node_not_found_object, users_not_found_of_user_group, users_not_found_of_user_group_object, workspace_not_found } from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { ConfigService } from '@nestjs/config';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { UtilsService } from 'src/utils/service/utils.service';
@Injectable()
export class UserWorkSpaceFolderRepository implements UserWorkSpaceFolderFunctionInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly configService: ConfigService,
    private readonly utilsService: UtilsService,
  ) { }
  //deprecated
  async findOneGroupById(groupId: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);

      const group = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });


      const uniqName = group.name.split('__workspace__folder_');
      group.name = uniqName[1];

      return group;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);

          default:
            throw new HttpException(error, 500);
        }
      }
    }
  }

  async getFolderGroups(workSpaceId: string, folderId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization, userid } = header;
      let userGroups = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/userGroups/getFolderUserGroups/${workSpaceId}/${folderId}`, {
          params: neo4jQuery,
          authorization,
        })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return userGroups;
    } catch (error) {
      if (error.response?.code) {

        throw new HttpException(error.message, 500);

      }
      else {

        throw new HttpException(error, 500);

      }
    }
  }

  // error tamam
  async getUsersOfFolderGroup(workSpaceId: string, folderId: string, groupId: string, header) {
    try {
      const { authorization, userid } = header;

      const getUsersOfFolderGroup = await this.httpService.get(`${process.env.WORKSPACE_URL}/users/getUserOfFolderGroup/${workSpaceId}/${folderId}/${groupId}`, { authorization }).then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return getUsersOfFolderGroup;
    } catch (error) {

      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();

          default:
            throw new HttpException(error.message, 500);
        }
      }
      else {
        throw new HttpException(error, 500);

      }
    }
  }

  async getUsersOfFolder(workSpaceId: string, folderId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization } = header;

      let users = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/users/getUsersOfFolder/${workSpaceId}/${folderId}` + `?page=${neo4jQuery.page}&limit=${neo4jQuery.limit}&orderBy=${neo4jQuery.orderBy}`, { authorization })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return users;
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  // error tamam
  async removeGroupById(groupId: any, workSpaceId: string, folderId: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);

      const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });


      const kafkaObject = {
        groupId,
        workSpaceId,
        folderId,
        userId: header.userid,
      };

      await this.kafkaService.producerSendMessage('deleteUserGroupFromFolder', JSON.stringify(kafkaObject));

      return group;


    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);

          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();

          default:
            throw new HttpException(error, 500);
        }
      }
    }
  }

  async updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
      const groupForAuth = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });


      let updatedString = this.updateString(groupForAuth.name, groupDto.name);

      const group = await this.httpService.put(url, { name: updatedString }, { Authorization: `Bearer ${access_token}` });


      const kafkaObject = {
        groupName: groupDto.name,
        referenceId: groupId,
      }
      await this.kafkaService.producerSendMessage('updateGroupName', JSON.stringify(kafkaObject));

      return group;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);

          default:
            throw new HttpException(I18NEnums.DEFAULT_ERROR, 403);
        }
      }
    }
  }

  //deprecated
  async createFolderGroup(createGroupDto: CreateGroupDto, workSpaceId: string, folderId: string, header: any) {
    try {
      const { realm , authorization } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrl(realm);
      const uuid = await generateUuid();
      createGroupDto['name'] = uuid + '__workspace_' + '_folder_' + createGroupDto['name'];

      await this.httpService.post(url, createGroupDto, { Authorization: `Bearer ${access_token}` });
      const groupForResponseUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(
        realm,
        'search',
        createGroupDto['name'],
        true,
      );

      const groupForResponse = await this.httpService.get(groupForResponseUrl, { Authorization: `Bearer ${access_token}` });

      await this.httpService.post(`${process.env.WORKSPACE_URL}/users/addUserGroupToFolder`,
        { group_Id: groupForResponse[0].id, folderId: folderId, workSpaceId: workSpaceId }, { authorization})



      return groupForResponse[0];
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code === CustomUserError.MAIN_NODE_NOT_FOUND) {
          main_node_not_found(error.response.name);
        }
        else {
          throw new HttpException(error.message, 500)
        }
      } else {
        throw new HttpException(error, 500)
      }
    }
  }

  // error tamam
  async addUserToFolderGroup(
    groupId: string,
    folderId: string,
    workSpaceId: string,
    userArray: UserIdDto,
    header: any,
  ) {
    try {
      const { realm , authorization } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }
        else {
          const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, groupId)
          await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });
        }

      }
      await this.httpService.post(`${process.env.WORKSPACE_URL}/users/addUsersToFolderGroup`, { userIdArray, folderId, workSpaceId, groupId }, { authorization})

    } catch (error) {

      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found("");

          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();


          default:
            throw new HttpException(error.message, 500);

        }
      }
      else {
        throw new HttpException(error, 500);
      }
    }
  }

  // error tamam
  async addUsersToFolder(folderId: string, workSpaceId: string, userArray: UserIdDto, header: any) {
    try {
      const { realm, authorization } = header;
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }
      }

      await this.httpService.post(
        `${process.env.WORKSPACE_URL}/users/addUsersToFolder`,
        { userIdArray, folderId, workSpaceId },
        { authorization },
      );
    } catch (error) {

      if (error.response?.code) {

        switch (error.response?.message?.response?.data?.code) {
          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found("");

          case CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER:
            user_already_exists_in_this_folder('');

          case CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE:
            folder_not_found_in_workspace('');

          case CustomUserError.WORKSPACE_NOT_FOUND:
            workspace_not_found("");

          case CustomUserError.FOLDER_NOT_FOUND:
            folder_not_found("");
          default:
            throw new HttpException(error.message, 500);

        }


      } else {

        throw new HttpException(error, 500);
      }
    }
  }

  //deprecated
  async addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });
      //const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
      //const groupForAuth = await this.httpService.get(urlForGroup, { authorization });



      for (let index = 0; index < rolesForGroupDto.roles.length; index++) {
        const urlForRole = await this.keycloackUrlGenerator.rolesUrlWithSearchString(
          realm,
          client[0].id,
          rolesForGroupDto.roles[index].name,
          true,
        );

        const roleForAuth = await this.httpService.get(urlForRole, { Authorization: `Bearer ${access_token}` });

        if (roleForAuth.length == 0) {
          throw new HttpException(role_not_found_object(rolesForGroupDto.roles[index].name), 404)
        } else {

          if (!roleForAuth[0].name.includes('WorkSpace')) {

            throw new HttpException(has_no_permission(), 403);
          }
        }
      }

      const url = await this.keycloackUrlGenerator.groupsUrlForRoles(realm, groupId, client[0].id);

      const group = await this.httpService.post(url, rolesForGroupDto.roles, { Authorization: `Bearer ${access_token}` });

      const finalResponse = { group };
      return finalResponse;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);

          case CustomUserError.ROLE_NOT_FOUND:
            role_not_found(error.response?.name);
          default:
            throw new HttpException(error, 500);
        }
      }
      else {

        throw new HttpException(error, 500);
      }
    }
  }

  // error tamam
  async removeUsersFromFolder(folderId: string, workSpaceId: string, userArray: UserIdDto, header: any) {
    try {
      const { realm, authorization } = header;
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }
      }

      const createdByKafkaObject = {
        folderId,
        userIdArray,
        workSpaceId,
      };

      await this.kafkaService.producerSendMessage('deleteUsersFromFolder', JSON.stringify(createdByKafkaObject));
    } catch (error) {
      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found("");

          default:
            throw new HttpException(error, 500);

        }

      } else {

        throw new HttpException(error, 500);
      }
    }
  }

  // error
  async removeUsersFromFolderGroup(
    groupId: string,
    folderId: string,
    workSpaceId: string,
    userArray: UserIdDto,
    header: any,
  ) {
    try {
      const { realm } = header;
      const { userIdArray } = userArray;
      const access_token = await this.utilsService.getAdminToken();


      for (let index = 0; index < userIdArray.length; index++) {


        const userNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.USER],
          { isDeleted: false, referenceId: userIdArray[index].id })

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }
        else {


          const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, groupId);

          await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

          const createdByKafkaObject = {
            groupId: groupId,
            userIdArray: [userIdArray[index].id],
            workSpaceId,
            folderId,
          };

          await this.kafkaService.producerSendMessage('deleteUsersFromFolderGroup', JSON.stringify(createdByKafkaObject));

        }
      }
    } catch (error) {
      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();

          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found('');

          case CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP:
            users_not_found_of_user_group("");

          default:
            throw new HttpException(error.message, 500);

        }

      } else {

        throw new HttpException(error, 500);
      }
    }
  }

  private updateString(originalString, newGroup) {
    // Split the original string by '_WorkSpace_'
    let splitArray = originalString.split('_Folder_');

    // Update the group part with the new group
    splitArray[0] = newGroup;

    // Join the array back into a string
    let updatedString = splitArray.join('_Folder_');

    return updatedString;
  }
}
