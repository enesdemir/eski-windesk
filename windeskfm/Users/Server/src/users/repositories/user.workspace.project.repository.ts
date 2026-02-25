import { log } from 'console';
import { HttpException, Inject, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import { UserFunctionInterface, UserWorkSpaceProjectFunctionInterface } from 'src/common/interface/user.func.interface';
import { has_no_permission } from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { UpdateUserGroupDto, UserIdDto } from '../dto/create-user.dto';
import { UserForNeo4j } from '../entities/user.entity';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { FacilityStructureNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { ConfigService } from '@nestjs/config';
import {
  group_not_found,
  group_not_found_object,
  main_node_not_found,
  main_node_not_found_object,
  role_not_found,
  role_not_found_object,
  user_node_not_found,
  user_node_not_found_object,
  users_not_found_of_user_group,
  users_not_found_of_user_group_object,
} from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { UtilsService } from 'src/utils/service/utils.service';
@Injectable()
export class UserWorkSpaceProjectRepository implements UserWorkSpaceProjectFunctionInterface {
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


      const uniqName = group.name.split('__workspace__project_');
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
      else {
        throw new HttpException(error.response?.message.response?.data?.error, 500);
      }
    }
  }

  //  error tamam
  async getProjectGroups(workSpaceId: string, projectId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization, userid } = header;
      let userGroups = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/userGroups/getProjectUserGroups/${workSpaceId}/${projectId}`, {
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
  async getUsersOfProjectGroup(workSpaceId: string, projectId: string, groupId: string, header) {
    try {
      const { authorization, userid } = header;
      // const projectGroup= await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.PROJECT_GROUP],{referenceId:groupId,isDeleted:false});


      // if(projectGroup.length==0){
      //   throw new HttpException(group_not_found_object(),400);
      // }


      const getUsersOfProjectGroup = await this.httpService.get(`${process.env.WORKSPACE_URL}/userGroups/getUserOfProjectGroup/${workSpaceId}/${projectId}/${groupId}`, { authorization }).then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return getUsersOfProjectGroup;


    } catch (error) {
      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();
        }
      }
      else {
        throw new HttpException(error.message, 500);

      }
    }
  }

  // error tamam
  async getUsersOfProject(workSpaceId: string, projectId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization } = header;

      let users = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/userGroups/getUsersOfProject/${workSpaceId}/${projectId}` + `?page=${neo4jQuery.page}&limit=${neo4jQuery.limit}&orderBy=${neo4jQuery.orderBy}`, { authorization })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return users;
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
      const groupForAuth = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      // for roles
      // const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      // const client = await this.httpService.get(clientUrl, { authorization });
      //

      let updatedString = this.updateString(groupForAuth.name, groupDto.name);

      // const name = groupForAuth.name.split('__workspace__project_')[0] + '__workspace__project_';
      // let groupNameForKafka =groupDto.name
      // groupDto.name = name + groupDto.name;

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

  async addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });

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
  async removeUsersFromProject(projectId: string, workSpaceId: string, userArray: UserIdDto, header: any) {
    try {
      const { realm, authorization } = header;
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {

        const userNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.USER],
          { isDeleted: false, referenceId: userIdArray[index].id })

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }
      }

      const createdByKafkaObject = {
        projectId,
        userIdArray,
        workSpaceId,
      };

      await this.kafkaService.producerSendMessage('deleteUsersFromProject', JSON.stringify(createdByKafkaObject));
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

  // error tamam
  async removeUsersFromProjectGroup(groupId: string, projectId: string, workSpaceId: string, userArray: UserIdDto, header: any) {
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

        const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, groupId);

        await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

        const createdByKafkaObject = {
          groupId: groupId,
          userIdArray: [userIdArray[index].id],
          workSpaceId,
          projectId
        };

        await this.kafkaService.producerSendMessage('deleteUsersFromProjectGroup', JSON.stringify(createdByKafkaObject));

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


  async removeGroupById(groupId: string, workSpaceId: string, projectId: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);


      const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

      const kafkaObject = {
        groupId,
        workSpaceId,
        projectId,
        userId: header.userid,
      };

      await this.kafkaService.producerSendMessage('deleteUserGroupFromProject', JSON.stringify(kafkaObject));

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
  // error tamam
  async addUserToProjectGroup(
    groupId: string,
    projectId: string,
    workSpaceId: string,
    userArray: UserIdDto,
    header: any,
  ) {
    try {
      const { realm , authorization} = header;
      const { userIdArray } = userArray;
      const access_token = await this.utilsService.getAdminToken();
      for (let index = 0; index < userIdArray.length; index++) {


        const userNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.USER],
          { isDeleted: false, referenceId: userIdArray[index].id })

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        } else {

          const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, groupId);

          await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });

        }
      }

      await this.httpService.post(`${await this.configService.get('WORKSPACE_URL')}/users/addUsersToProjectGroup`, { userIdArray, projectId, workSpaceId, groupId }, { authorization})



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

  //deprecated
  async createProjectGroup(createGroupDto: CreateGroupDto, workSpaceId: string, projectId: string, header: any) {
    try {
      const { realm , authorization} = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrl(realm);
      const uuid = await generateUuid();
      createGroupDto['name'] = uuid + '__workspace_' + '_project_' + createGroupDto['name'];

      await this.httpService.post(url, createGroupDto, { Authorization: `Bearer ${access_token}` });
      const groupForResponseUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(
        realm,
        'search',
        createGroupDto['name'],
        true,
      );

      const groupForResponse = await this.httpService.get(groupForResponseUrl, { Authorization: `Bearer ${access_token}` });

      await this.httpService.post(`${process.env.WORKSPACE_URL}/userGroups/addUserGroupToProject`, { groupId: groupForResponse[0].id, projectId, workSpaceId }, { authorization })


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

  async addUsersToProject(projectId: string, workSpaceId: string, userArray: UserIdDto, header: any) {
    try {
      const { realm, authorization } = header;
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {

        const userNode = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.USER],
          { isDeleted: false, referenceId: userIdArray[index].id })

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(""), 404);
        }

      }


      await this.httpService.post(`${process.env.WORKSPACE_URL}/users/addUsersToProject`, { userIdArray, projectId, workSpaceId }, { authorization })


    } catch (error) {
      if (error.response?.code) {

        switch (error.response?.code) {
          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found("");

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
    let splitArray = originalString.split('_Project_');

    // Update the group part with the new group
    splitArray[0] = newGroup;

    // Join the array back into a string
    let updatedString = splitArray.join('_Project_');

    return updatedString;
  }
}
