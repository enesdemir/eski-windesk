import { HttpException, Inject, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { ContainerType, CreateGroupDto, GroupGetDto, ProcessType, UpdateGroupDto } from '../dto/create-group.dto';
import { UserFunctionInterface, UserWorkSpaceFunctionInterface } from 'src/common/interface/user.func.interface';
import { has_no_permission } from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { UpdateUserGroupDto, UserIdDto, UserToContainerGroupsDto } from '../dto/create-user.dto';
import { UserForNeo4j } from '../entities/user.entity';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { FacilityStructureNotFountException } from 'src/common/notFoundExceptions/not.found.exception';
import { RelationName } from 'src/common/const/relation.name.enum';
import { ConfigService } from '@nestjs/config';
import { CustomUserError } from 'src/common/const/custom.user.enum';

import {
  group_not_found,
  group_not_found_object,
  main_node_not_found,
  main_node_not_found_object,
  user_already_exists_in_this_workspace,
  user_already_exists_in_this_workspace_group,
  user_node_not_found,
  user_node_not_found_object,
  users_not_found_of_user_group,
  users_not_found_of_user_group_object,
  workspace_not_found,
} from 'src/common/const/custom.user.error';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { UtilsService } from 'src/utils/service/utils.service';
import { UserService } from '../services/users.service';
import { UserContainerService } from '../services/users.container.service';

/**
 * User Repository For Database Reactions
 */
@Injectable()
export class UserWorkSpaceRepository implements UserWorkSpaceFunctionInterface {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly configService: ConfigService,
     private readonly utilsService: UtilsService,
     private readonly userService: UserService,
     private readonly userContainerService: UserContainerService

  ) { }
  // error tamam
  async createWorkOrderGroup(createGroupDto: CreateGroupDto, workSpaceId: string, header: any) {
    try {
      const { realm ,authorization} = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrl(realm);
      const uuid = await generateUuid();
      createGroupDto['name'] = uuid + '__workspace_' + createGroupDto['name'];

      await this.httpService.post(url, createGroupDto, { Authorization: `Bearer ${access_token}` });
      const groupForResponseUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(
        realm,
        'search',
        createGroupDto['name'],
        true,
      );

      const groupForResponse = await this.httpService.get(groupForResponseUrl, { Authorization: `Bearer ${access_token}` });

      await this.httpService.post(
        `${process.env.WORKSPACE_URL}/addUserGroupToWorkSpace`,
        { groupId: groupForResponse[0].id, workSpaceId },
        { authorization},
      );

      return groupForResponse[0];
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code === CustomUserError.MAIN_NODE_NOT_FOUND) {
          main_node_not_found(error.response.name);
        }
      } else {
        throw new HttpException(error.message, 500);
      }
    }
  }

  // error tamam
  async getWorkSpaceGroupsByWorkSpaceId(workSpaceId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization, userid } = header;
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      let userGroups = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/getWorkSpacesGroupsByWorkSpacesId/${workSpaceId}`, {
          params: neo4jQuery,
          authorization,
        })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      return userGroups;
    } catch (error) {
      throw new HttpException(error.message, 500);
    }
  }

  async findWorkOrderGroups(neo4jQuery: PaginationParams, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(realm, 'search', 'workspace_');
      const countUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchFieldAndCount(
        realm,
        'search',
        '__workspace_',
      );

      let groups = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });
      const totalCount = await this.httpService.get(countUrl, { Authorization: `Bearer ${access_token}` });

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      // console.log(neo4jQuery);
      groups = groups.slice(neo4jQuery.skip, neo4jQuery.skip + neo4jQuery.limit);
      groups = groups.map((group) => {
        const uniqName = group.name.split('__workspace_');
        group.name = uniqName[1];
        return group;
      });
      const finalResponse = { groups, totalCount };
      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }
  async findWorkOrderRoles(neo4jQuery: PaginationParams, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });

      const url = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, client[0].id, 'workspace_');

      let roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });
      roles = roles.map((role) => {
        role.roleName = role.name;
        const uniqName = role.name.split('workspace_');
        role.name = uniqName[1];
        return role;
      });
      const finalResponse = { roles };
      return finalResponse;
    } catch (error) {
      const code = error.response?.code;
    }
  }

  // error tamam
  async updateGroupById(id: string, groupDto: UpdateGroupDto, header: any) {
    try {
      const { realm, authorization ,userid , customRoleType } = header;
      console.log(header);
      
       if (customRoleType && customRoleType == 2) {
          const workSpaceUrl = await this.configService.get('WORKSPACE_URL');
      const groups =
       await this.httpService.get(workSpaceUrl+'/get/groups/i/manage', { Authorization: header.authorization , userId:header.userid });
         if (!groups || groups.length == 0 || !groups.includes(id)) {
           throw new HttpException('You are not allowed to make admin for this group', 403);
           //console.log("group_id:"+groupId+" için yetkiniz yok");
           //return;
         }
      }



      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, id);
      const groupForAuth = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      let updatedString = this.updateString(groupForAuth.name, groupDto.name);

      const group = await this.httpService.put(url, { name: updatedString }, { Authorization: `Bearer ${access_token}` });

      // const kafkaObject = {
      //   groupName: groupDto.name,
      //   referenceId: id,
      //   userId: userid,
      // };
      // await this.kafkaService.producerSendMessage('updateGroupName', JSON.stringify(kafkaObject));


     const wsUrl = this.configService.get('WORKSPACE_URL')+`/get/userGroup/Of/container/${id}`; //id -> groupId
      const containerUserGroup = await this.httpService.get(wsUrl, { authorization });
      let container = [];
      for (let i in containerUserGroup) {
        if (containerUserGroup[i]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.length > 0) {
          container.push(containerUserGroup[i]);
        }
      }

     
      await this.httpService.post(
        `${process.env.WORKORDER_URL}/container/updateWorkSpaceGroupName`,
        {
          groupName: groupDto.name,
          referenceId: id,
          ...(groupDto.email && {email:groupDto.email}),
          ...(groupDto.requestType && {requestType:groupDto.requestType}),
          ...(groupDto.isDefault != undefined && {isDefault:groupDto.isDefault}),
        },
        { authorization},
      ).catch(async (err) => {

        await this.httpService.put(url, { name: groupForAuth.name }, { Authorization: `Bearer ${access_token}` });

          throw err;
        });

     

       //let userRequestTypes = await this.userService.getUsersRequestTypes(container?.[0]?.id, header);   // Bu sorgu değişecek (performans)
       //userRequestTypes = userRequestTypes?.filter((user) => user?.workSpacesConnection?.edges?.length > 0);  


      let userRequestTypes = await this.userService.getUsersRequestTypes(container?.[0]?.id, header);


      // if ( (((container?.[0].usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node.isDefault && groupDto.isDefault == undefined) || 
      //   (groupDto.isDefault))  &&
      //  groupDto?.requestType && groupDto?.requestType !==
      //   container?.[0].usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node.issueRequestTypeConnection?.edges?.[0]?.node.code) || 
      //   (groupDto.isDefault && !container?.[0].usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node.isDefault)) {
      if ((groupDto.isDefault && groupDto?.requestType && groupDto?.requestType !==
          container?.[0].usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node.issueRequestTypeConnection?.edges?.[0]?.node.code) ||
           (!container?.[0].usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node.isDefault && groupDto.isDefault)) {

         const getGroupUsersUrl = this.configService.get('WORKSPACE_URL')+`/get/workspace/groups/users/${id}`; //id -> groupId    
         const usrs = await this.httpService.get(getGroupUsersUrl, {authorization});

        const userIdArrayWillDelete = usrs && usrs?.length > 0 ? usrs: [];  

         if (userIdArrayWillDelete?.length > 0) {
           const userToContainerGroupsDtoDelete = new UserToContainerGroupsDto();
          userToContainerGroupsDtoDelete.containerId = +container?.[0]?.id;
          userToContainerGroupsDtoDelete.containerType =  ContainerType.WORKSPACE;
          userToContainerGroupsDtoDelete.groupIds = [id];
          userToContainerGroupsDtoDelete.processType = ProcessType.DELETE;
          userToContainerGroupsDtoDelete.userIdArray = userIdArrayWillDelete;
           await this.userContainerService.usersToContainerGroups(userToContainerGroupsDtoDelete, header);
         }   

      const wsUrl = this.configService.get('WORKSPACE_URL')+`/get/userGroup/Of/container/${id}`; //id -> groupId
      const containerUserGroup = await this.httpService.get(wsUrl, { authorization });
      let container1 = [];
      for (let i in containerUserGroup) {
        if (containerUserGroup[i]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.length > 0) {
          container1.push(containerUserGroup[i]);
        }
      }


        const userIdArrayWillAdd = []; 
        
        for(let i in userRequestTypes) {
              
          const isUserInWorkSpace = container1?.[0]?.hasMemberUsersConnection?.edges?.filter(usr => usr?.node?.referenceId === userRequestTypes[i]?.user);
          if (isUserInWorkSpace?.length > 0) {
            let workSpaceUser = userRequestTypes[i];
            const userControl =  container1?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.[0]?.node?.hasMemberUsersConnection?.edges?.filter(usr => usr?.node?.referenceId ===workSpaceUser?.user);
              if (!userControl || userControl?.length === 0) {
                if ( workSpaceUser?.arr?.length > 0) {

                    
                   const requestTypeControl = workSpaceUser?.arr?.
                     filter(reqType => reqType?.user=== workSpaceUser?.user && reqType?.issueRequestTypes ===  groupDto?.requestType);
                  

                  if (requestTypeControl && requestTypeControl?.length > 0) {
                    userIdArrayWillAdd.push({id:workSpaceUser?.user});
                  }
                }                      
              }
              else {

                if ( workSpaceUser?.arr?.length > 0) {
                
                  let reqTypes = [];
                  for (let j in workSpaceUser?.arr) {
                      let reqType = workSpaceUser?.arr?.[j];
                      if (workSpaceUser?.user === reqType?.user) {
                        reqTypes.push(reqType);
                      }
                  }; 

                  let userReqs = reqTypes?.filter(req => req === groupDto?.requestType)

              

                // if (!userReqs || userReqs?.length === 0) {
                //   userIdArrayWillDelete.push({id:workSpaceUser?.referenceId});
                //  }
               }
               else {
                  //  userIdArrayWillDelete.push({id:workSpaceUser?.referenceId});
               }                      
             }

          }
         }

         

        
                     
                        
        

        const userToContainerGroupsDtoAdd = new UserToContainerGroupsDto();
        userToContainerGroupsDtoAdd.containerId = +container1?.[0]?.id;
        userToContainerGroupsDtoAdd.containerType =  ContainerType.WORKSPACE;
        userToContainerGroupsDtoAdd.groupIds = [id];
        userToContainerGroupsDtoAdd.processType = ProcessType.ADD;
        userToContainerGroupsDtoAdd.userIdArray = userIdArrayWillAdd;                
                        
        await this.userContainerService.usersToContainerGroups(userToContainerGroupsDtoAdd, header);

     



        }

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
            throw new HttpException(I18NEnums.DEFAULT_ERROR, 400);
        }
      }
      else {
        throw new HttpException(error, 500);
      }
    }
  }

  // workspacenin olup olmadığı belli değil
  async removeGroupById(group_id: any, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);

      const groupForAuth = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      // if (!groupForAuth.name.includes('__workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }
      const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

      //await this.httpService.delete(`${await this.configService.get('WORKSPACE_URL')}/groups/deleteWorkspaceGroup/${workSpaceId}/${group_id}`, { authorization });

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

  async getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
      // if (!groupForAuth.name.includes('__workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }
      const url = await this.keycloackUrlGenerator.groupsUrlforMembers(realm, groupId, neo4jQuery);

      const groupMembers = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      const finalResponse = { groupMembers };
      return finalResponse;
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

  async getRolesByName(roleName: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });

      const url = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, client[0].id, roleName);

      const roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      const finalResponse = { roles };
      return finalResponse;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async deleteRolesFromGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
      // if (!groupForAuth.name.startsWith('workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });
      const url = await this.keycloackUrlGenerator.groupsUrlForRoles(realm, group_id, client[0].id);
      const { roles } = rolesForGroupDto;

      const group = await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` }, roles);

      const finalResponse = { group };
      return finalResponse;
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
  async addRolesToGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });
      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });

      // if (!groupForAuth || !groupForAuth.name.includes('__workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      for (let index = 0; index < rolesForGroupDto.roles.length; index++) {
        const urlForRole = await this.keycloackUrlGenerator.rolesUrlWithSearchString(
          realm,
          client[0].id,
          rolesForGroupDto.roles[index].name,
          true,
        );

        const roleForAuth = await this.httpService.get(urlForRole, { Authorization: `Bearer ${access_token}` });

        // if (!roleForAuth[0].name.includes('workspace_')) {
        //   console.log('here');

        //   throw new HttpException(has_no_permission(), 403);
        // }
      }

      const url = await this.keycloackUrlGenerator.groupsUrlForRoles(realm, group_id, client[0].id);

      const group = await this.httpService.post(url, rolesForGroupDto.roles, { Authorization: `Bearer ${access_token}` });

      const finalResponse = { group };
      return finalResponse;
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

  // error tamam
  async deleteUserFromGroup(updateUserGroupDto: UpdateUserGroupDto, group_id: any, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { userIdArray, workSpaceId } = updateUserGroupDto;

      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
      // if (!groupForAuth.name.includes('__workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(''), 404);
        } else {
          const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, group_id);

          await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

          const createdByKafkaObject = {
            groupId: group_id,
            userIdArray: [userIdArray[index].id],
            workSpaceId,
          };

          await this.kafkaService.producerSendMessage(
            'deleteUsersFromWorkSpaceGroup',
            JSON.stringify(createdByKafkaObject),
          );
        }
      }

      return groupForAuth;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);

          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();

          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found('');

          case CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP:
            users_not_found_of_user_group('');

          default:
            throw new HttpException(error, 500);
        }
      }
    }
  }
  // workspace olmayınca burada onu kontrol etmiyor
  async addUsersToGroup(updateUserGroupDto: UpdateUserGroupDto, group_id: any, header: any) {
    try {
      const { realm , authorization} = header;
      const access_token = await this.utilsService.getAdminToken();
      const { userIdArray, workSpaceId, workSpaceLabel } = updateUserGroupDto;

      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
      // if (!groupForAuth.name.includes('__workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(''), 404);
        }

        const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, userIdArray[index].id, group_id);

        await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });
      }
      const addUsersToGroup = await this.httpService.post(
        `${process.env.WORKSPACE_URL}/addUsersToWorkSpaceGroup`,
        { userIdArray, groupId: group_id, workSpaceId },
        {authorization },
      );

      return groupForAuth;
    } catch (error) {
      if (error.response?.code) {
        const { code } = error.response;
        switch (code) {
          case CustomClassificationError.HAS_NO_PERMISSION:
            throw new HttpException(I18NEnums.USER_NOT_HAVE_PERMISSION, 403);
          // case CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE_GROUP:
          //   throw new user_already_exists_in_this_workspace_group(error.response?.name);
          case CustomUserError.GROUP_NOT_FOUND:
            group_not_found();

          case CustomUserError.USER_NODE_NOT_FOUND:
            user_node_not_found('');
          default:
            throw new HttpException(error.message, 500);
        }
      }
    }
  }
  async findOneGroupdById(group_id: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.groupsUrlWithId(realm, group_id);

      const group = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      // if (!group.name.includes('_WorkSpace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      const uniqName = group.name.split('_WorkSpace_');
      group.name = uniqName[0];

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

  async findOneRoleById(role_id: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });
      const url = await this.keycloackUrlGenerator.rolesUrlWithId(realm, client[0].id, role_id);

      const role = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      // if (!role.name.includes('workspace_')) {
      //   throw new HttpException(has_no_permission(), 403);
      // }

      const finalResponse = { role };
      return finalResponse;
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

  // error tamam
  async addUserToWorkSpace(workSpaceId: string, userArray: UserIdDto, header) {
    try {
      const { userIdArray } = userArray;
      const { authorization } = header;
      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(''), 404);
        }
      }

      const addUserToWorkSpace = await this.httpService.post(
        `${process.env.WORKSPACE_URL}/addUserToWorkSpace/${workSpaceId}`,
        { userIdArray },
        { authorization },
      );
    } catch (error) {
      if (error?.response) {
        if (error.response?.code == CustomUserError.USER_NODE_NOT_FOUND) {
          user_node_not_found('');
        } else {
          throw new HttpException(error.response?.message, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  // error tamam
  async removeUserFromWorkSpace(workSpaceId: string, userArray: UserIdDto, header) {
    try {
      const { userIdArray } = userArray;

      for (let index = 0; index < userIdArray.length; index++) {
        const userNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER], {
          isDeleted: false,
          referenceId: userIdArray[index].id,
        });

        if (userNode.length == 0) {
          throw new HttpException(user_node_not_found_object(''), 404);
        }
      }

      const createdByKafkaObject = {
        workSpaceId,
        userIdArray,
        header,
      };

      await this.kafkaService.producerSendMessage('deleteUserFromWorkspace', JSON.stringify(createdByKafkaObject));
    } catch (error) {
      if (error?.response) {
        if (error.response?.code == CustomUserError.USER_NODE_NOT_FOUND) {
          user_node_not_found('');
        } else {
          throw new HttpException(error.response?.message, 500);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //error tamam
  async getUsersFromWorkspace(workSpaceId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { authorization } = header;

      let users = await this.httpService
        .get(`${process.env.WORKSPACE_URL}/getWorkSpaceUsersByWorkSpaceId/${workSpaceId}`, {
          params: neo4jQuery,
          authorization,
        })
        .then((response) => response)
        .catch((error) => {
          throw new HttpException(error, 500);
        });

      return users;
    } catch (error) {
      throw new HttpException(error.message, 500);
    }
  }

  async getMultipleGroup(data: GroupGetDto, header) {
    try {
      // const { realm, authorization}= header;
      const { groupGetArray } = data;
      const groupArray = [];
      for (let index = 0; index < groupGetArray.length; index++) {
        const group = await this.findOneGroupdById(groupGetArray[index].id, header);

        groupArray.push(group);
      }
      return groupArray;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  private updateString(originalString, newGroup) {
    // Split the original string by '_WorkSpace_'
    let splitArray = originalString.split('_WorkSpace_');

    // Update the group part with the new group
    splitArray[0] = newGroup;

    // Join the array back into a string
    let updatedString = splitArray.join('_WorkSpace_');

    return updatedString;
  }
}
