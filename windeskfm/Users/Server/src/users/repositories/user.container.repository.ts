import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { PaginationParams } from 'src/common/dto/pagination.query';
import {
  CompositeContainerRolesDto,
  ContainerRolesDto,
  ProcessCompositeRolesDto,
  RolesForContainerAssigneeDto,
} from '../dto/roles-for-groups.dto';
import {
  AssigneeType,
  ContainerType,
  CreateContainerGroupDto,
  GetContainerAssigneeRolesDto,
  OperationalType,
  ProcessType,
} from '../dto/create-group.dto';
import { has_no_permission, user_already_exist } from 'src/common/const/custom.classification.error';
import { CustomClassificationError } from 'src/common/const/custom.classification.enum';
import { I18NEnums } from 'src/common/const/i18n.enum';
import { UserToContainerGroupDto, UserToContainerGroupsDto } from '../dto/create-user.dto';

import { GROUP_ALREADY_EXISTS_IN_CONTAINER, group_not_found, main_node_not_found, user_node_not_found } from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { UserContainerInterface } from 'src/common/interface/user.container.interface';
import { ConfigService } from '@nestjs/config';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserFunctionInterface } from 'src/common/interface/user.func.interface';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { UtilsService } from 'src/utils/service/utils.service';
import { group } from 'console';
import { UserService } from '../services/users.service';
@Injectable()
export class UserContainerRepository implements UserContainerInterface {
  constructor(
    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly configService: ConfigService,
    private readonly utilsService: UtilsService,
    private readonly userService: UserService,

  ) { }
  async getClientId(header) {
    const { realm } = header;
    const access_token = await this.utilsService.getAdminToken();
    const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);

    const client = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });

    return client[0].id;
  }

  async getRolesByName(roleName: string, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientId = await this.getClientId(header);
      const url = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, clientId, roleName, true);

      const roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      const finalResponse = { roles };
      return finalResponse;
    } catch (error) {
      if (error.response?.message?.response) {
        let keycloakError = error.response?.message?.response;
        throw new HttpException(keycloakError.data?.error, 500);
      } else if (error.response?.message?.message) {
        throw new HttpException(error.response?.message?.message, 500);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getContainerRoles(
    containerId: string,
    containerType: ContainerType,
    neo4jQuery: PaginationParams,
    header: any,
  ) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientId = await this.getClientId(header);
      const searchString = `_${containerType}_${containerId}`;

      const url = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, clientId, searchString);

      const roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      const skip = (neo4jQuery.page - 1) * neo4jQuery.limit;
      const startIdx = skip;
      const endIdx = startIdx + neo4jQuery.limit;
      const paginatedRoles = roles.slice(startIdx, endIdx).map(({ name, id }) => {
        const roleName = name.split(searchString)[0];

        return { roleName, name, id };
      });

      return { roles: paginatedRoles };
    } catch (error) {
      const code = error.response?.code;
      // Handle error if needed
      throw new HttpException(error, code || 500);
    }
  }
  async createContainerRoles(createRolesDto: ContainerRolesDto, header: any) {
    try {
      const { realm, authorization } = header;
      const { containerId, containerType } = createRolesDto;

      const clientId = await this.getClientId(header);
      const url = await this.keycloackUrlGenerator.rolesUrl(realm, clientId);

      const customRoles = [
        'WorkflowCreate',
        'WorkflowDelete',
        'WorkflowUpdate',
        'WorkflowView',
        'WorkSpaceResourceCreate',
        'WorkSpaceResourceDelete',
        'WorkSpaceResourceUpdate',
        'WorkSpaceResourceView',
        'WorkSpaceUserCreate',
        'WorkSpaceUserDelete',
        'WorkSpaceUserUpdate',
        'WorkSpaceUserView',
        'WorkSpaceGroupCreate',
        'WorkSpaceGroupDelete',
        'WorkSpaceGroupUpdate',
        'WorkSpaceGroupView',
        'ViewMaterialRequest001',
        'DeleteMaterialRequest001',
        'UpdateMaterialRequest001',
        'CreateMaterialRequest001',
        'DeleteIssue001',
        'ViewIssue001',
        'UpdateIssue001',
        'CreateIssue001',
        'ViewMaintenance001',
        'DeleteMaintenance001',
        'UpdateMaintenance001',
        'CreateMaintenance001',
        'ViewFault001',
        'UpdateFault001',
        'CreateFault001',
        'DeleteFault001',
        'CreateSupport001',
        'DeleteSupport001',
        'UpdateSupport001',
        'ViewSupport001',
        'workspace_admin',
        'workspace_create',
        'workspace_delete',
        'workspace_manager',
        'workspace_update',
        'workspace_user_admin',
        'workspace_view',
      ];

      const rolesToCreate = customRoles.map((roleName) => ({
        name: `${roleName}_${containerType}_${containerId}`,
        description: `${roleName}_${containerType}_${containerId}`,
        composite: true,
      }));

      console.log('roles to Create', rolesToCreate);
      console.log(url);

      const existingRole = await this.getRolesByName(rolesToCreate[0].name, header);
      if (existingRole?.roles?.length) {
        throw new HttpException('Role already exists', 400);
      }

      await Promise.all(rolesToCreate.map((role) => this.httpService.post(url, role, { authorization })));

      return { rolesToCreate, url };
    } catch (error) {
      if (error.response?.message?.response) {
        let keycloakError = error.response?.message?.response;

        throw new HttpException(keycloakError.data?.error, 500);
      } else if (error.response?.code) {
        switch (error.response?.code) {
          case CustomUserError.MAIN_NODE_NOT_FOUND:
            main_node_not_found(error.response?.name);

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException({ message: error?.response }, error?.status);
      }
    }
  }

  private async compositeRolesProcess(
    roleName: string,
    clientId,
    processType: ProcessType,
    compositeRolesToAdd: any[],
    header,
  ) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const compositeUrl = await this.keycloackUrlGenerator.rolesUrlForComposite(realm, clientId, `${roleName}`);
      switch (processType) {
        case ProcessType.ADD:
          // Send a POST request to the Keycloak API to add the composite roles
          await Promise.all(
            compositeRolesToAdd.map((role) => this.httpService.post(compositeUrl, role, { Authorization: `Bearer ${access_token}` })),
          );
          console.log('added composite');
          break;

        case ProcessType.DELETE:
          // Send a POST request to the Keycloak API to add the composite roles

          await this.httpService.delete(compositeUrl, { Authorization: `Bearer ${access_token}` }, compositeRolesToAdd[0]);

          await Promise.all(
            compositeRolesToAdd.map((role) => this.httpService.delete(compositeUrl, { Authorization: `Bearer ${access_token}` }, role)),
          );
          console.log('deleted composite');

          break;

        default:
          throw new Error('Invalid Operation');
      }
    } catch (error) {
      if (error.response) {
        // If there is an error response from Keycloak, log the error message
        const errorMessage = error.response.data.errorMessage || error.response.data.error;
        console.error(`Keycloak error: ${error.response.data.errorMessage || error.response.data.error}`);
        throw new Error(errorMessage);
      } else {
        // If there is a general error, log the error message
        console.error(`Error adding composite roles to ${roleName}: ${error.message}`);
      }
      throw error;
    }
  }

  async createCompositeRoles(compositeContainerRolesDto: CompositeContainerRolesDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { containerId, containerType, roleName } = compositeContainerRolesDto;
      const clientId = await this.getClientId(header);

      const roleUrl = await this.keycloackUrlGenerator.rolesUrl(realm, clientId);
      const compositeUrl = await this.keycloackUrlGenerator.rolesUrlForComposite(realm, clientId, `${roleName}`);

      const rolesToCreate = {
        name: `${roleName}_${containerType}_${containerId}`,
        description: `Composite role for ${containerType} ${containerId} with role ${roleName}`,
        composite: true,
      };

      const existingRole = await this.getRolesByName(rolesToCreate.name, header);
      if (existingRole?.roles?.length) {
        throw new HttpException('Role already exists', 400);
      }
      await this.httpService.post(roleUrl, rolesToCreate, { Authorization: `Bearer ${access_token}` });

      console.log(`Composite role ${roleName} created successfully`);
      return { compositeUrl };
    } catch (error) {
      if (error?.response) {
        let keycloakError = error?.response?.data?.errorMessage || error?.response?.data?.error;

        throw new HttpException(keycloakError.data?.error, 400);
      } else if (error.response?.code) {
        switch (error.response?.code) {
          case CustomUserError.MAIN_NODE_NOT_FOUND:
            main_node_not_found(error.response?.name);

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException({ message: error?.response }, error?.status);
      }
    }
  }

  async processCompositeRoles(processCompositeRolesDto: ProcessCompositeRolesDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { roleName, rolesForComposite, processType } = processCompositeRolesDto;
      const clientId = await this.getClientId(header);

      const compositeUrl = await this.keycloackUrlGenerator.rolesUrlForComposite(realm, clientId, `${roleName}`);

      const existingRole = await this.getRolesByName(roleName, header);
      if (existingRole?.roles?.length) {
        throw new HttpException('Role already exists', 400);
      }

      const compositeRoles = await Promise.all(
        rolesForComposite.map(async ({ name }) => {
          const searchUrl = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, clientId, name, true);
          return this.httpService.get(searchUrl, { Authorization: `Bearer ${access_token}` });
        }),
      );
      await this.compositeRolesProcess(roleName, clientId, processType, compositeRoles, header);

      console.log(`Composite role ${roleName} `);
      return { compositeUrl };
    } catch (error) {
      if (error?.response) {
        let keycloakError = error?.response?.data?.errorMessage || error?.response?.data?.error;

        throw new HttpException(keycloakError.data?.error, 400);
      } else if (error.response?.code) {
        switch (error.response?.code) {
          case CustomUserError.MAIN_NODE_NOT_FOUND:
            main_node_not_found(error.response?.name);

          default:
            throw new HttpException(error, 500);
        }
      } else {
        throw new HttpException({ message: error?.response }, error?.status);
      }
    }
  }
  async getContainerGroups(
    containerId: string,
    containerType: ContainerType,
    operationalType: OperationalType,
    neo4jQuery: PaginationParams,
    header: any,
  ) {
    try {
      const { realm } = header;
      const searchField = `_${containerType}_${containerId}_${operationalType}`;
      const access_token = await this.utilsService.getAdminToken();
      const [url, countUrl] = await Promise.all([
        this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(realm, 'search', searchField, false),
        this.keycloackUrlGenerator.groupsUrlWithSearchBySearchFieldAndCount(realm, 'search', searchField),
      ]);

      const [groupsResponse, totalCountResponse] = await Promise.all([
        await this.httpService.get(url, { Authorization: `Bearer ${access_token}` }),
        await this.httpService.get(countUrl, { Authorization: `Bearer ${access_token}` }),
      ]);
      const skip = (neo4jQuery.page - 1) * neo4jQuery.limit;
      const startIdx = skip;
      const endIdx = startIdx + neo4jQuery.limit;

      const groups = groupsResponse.slice(startIdx, endIdx).map((group) => {
        const exactGroupName = group.name.split(searchField);
        group.name = exactGroupName[0];

        return group;
      });

      return { groups, totalCount: totalCountResponse };
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }





  async createContainerGroup(createGroupDto: CreateContainerGroupDto, header: any) {
    try {
      const { realm  , authorization, customRoleType} = header;
      const access_token = await this.utilsService.getAdminToken();
      const { containerId, containerType, groups, operationalType} = createGroupDto;
      const url = await this.keycloackUrlGenerator.groupsUrl(realm);



      // eklenen container içindeki grupları kontrol et
      const checkExistingGroupInContainer = async (groupName: string, containerId: number) => {
        const searchUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(
          realm,
          'search',
          `${groupName}_${containerType}_${containerId}_${operationalType}`,
          true,
        );
        const response = await this.httpService.get(searchUrl, { Authorization: `Bearer ${access_token}` });
        return response.length > 0;
      };

      const groupPromises = groups.map(async (groupAllProps) => {
        const  { email, requestType, isDefault, ...group } = groupAllProps;

        const originalName = group.name;
        const newGroupName = `${originalName}_${containerType}_${containerId}_${operationalType}`;

        // grup ismi kontrol et (aynı container)
        const groupExists = await checkExistingGroupInContainer(originalName, containerId);
        if (groupExists) {
          GROUP_ALREADY_EXISTS_IN_CONTAINER(originalName);

        }

        // grubu olustur
        await this.httpService.post(url, { ...group, name: newGroupName }, { Authorization: `Bearer ${access_token}` });

        const groupForResponseUrl = await this.keycloackUrlGenerator.groupsUrlWithSearchBySearchField(
          realm,
          'search',
          newGroupName,
          false,
        );

        const groupForResponse = await this.httpService.get(groupForResponseUrl, { Authorization: `Bearer ${access_token}` });
        if (operationalType === OperationalType.OPERATIONAL_GROUP) {

          // const createdByKafkaObject = {
          //   groupForResponse,
          //   containerId,
          //   containerType,
          //   operationalType,
          //   authorization,
          //   userId: header.userid,
          // };
          // await this.kafkaService.producerSendMessage('addGroupToContainer', JSON.stringify(createdByKafkaObject));

          await this.httpService
            .post(
              `${this.configService.get('WORKORDER_URL')}/container/addGroupToContainer`,
              { groupForResponse, containerId, containerType, operationalType, email, requestType, isDefault },
              { authorization },
            )
            .catch(async (error) => {
              // rollbackeMail, requestType, isDefault
              const delete_url = await this.keycloackUrlGenerator.groupsUrlWithId(
                await this.configService.get('KEYCLOAK_REALM'),
                groupForResponse[0].id,
              );

              await this.httpService.delete(delete_url, { Authorization: `Bearer ${access_token}` });

              throw error;
            });


            let userIdArray = [];
            const foreignWorkSpaceUrl = await this.configService.get('WORKSPACE_URL')+'/get/properties/'+ +containerId+'/undefined'; 
            const workspaceDefaultGroups = await this.httpService.get(foreignWorkSpaceUrl, {authorization });
            let createdDefaultGroup;

            for(let j in workspaceDefaultGroups.usingWorkspaceAsUserGroupUserGroupsConnection?.edges) {
               if (workspaceDefaultGroups.usingWorkspaceAsUserGroupUserGroupsConnection?.edges[j]?.node?.referenceId === groupForResponse[0].id) {
                  createdDefaultGroup = workspaceDefaultGroups.usingWorkspaceAsUserGroupUserGroupsConnection?.edges[j]?.node;
               }    
            }

            let userRequestTypes = await this.userService.getUsersRequestTypes(containerId.toString(), header);

            // userRequestTypes = userRequestTypes?.filter((user) => user?.workSpacesConnection?.edges?.length > 0); 

             for(let i in userRequestTypes) {
              
               const isUserInWorkSpace = workspaceDefaultGroups?.hasMemberUsersConnection?.edges?.filter(usr => usr?.node?.referenceId === userRequestTypes[i]?.user);
               if (isUserInWorkSpace && isUserInWorkSpace?.length > 0) {
                  let workSpaceUser = userRequestTypes[i];
                  const userControl =  createdDefaultGroup?.hasMemberUsersConnection?.edges?.filter(usr => usr?.node?.referenceId ===workSpaceUser?.user);
                    if (!userControl || userControl?.length === 0) {
                      if ( workSpaceUser?.arr?.length > 0) {
                          const requestTypeControl = workSpaceUser?.arr?.
                          filter(reqType => reqType?.user=== workSpaceUser?.user && reqType?.issueRequestTypes ===  createdDefaultGroup?.issueRequestTypeConnection?.edges?.[0].node?.code);
                        if (requestTypeControl && requestTypeControl?.length > 0) {
                          userIdArray.push({id:workSpaceUser?.user});
                        }
                      }                      
                    }
                  }
               
            }

       

                const userToContainerGroupsDto = new UserToContainerGroupsDto();
                userToContainerGroupsDto.containerId = +containerId;
                userToContainerGroupsDto.containerType =  ContainerType.WORKSPACE;
                userToContainerGroupsDto.groupIds = [groupForResponse[0].id];
                userToContainerGroupsDto.processType = ProcessType.ADD;
                userToContainerGroupsDto.userIdArray = userIdArray;
            
               
               await this.usersToContainerGroups(userToContainerGroupsDto, header);
                // await this.kafkaService.producerSendMessage('add_delete_user_to_from_group_according_to_request_types', JSON.stringify(
                //   {
                //   userToContainerGroupsDto,
                //   header
                //   }
                // ))

        }

        return groupForResponse;
      });

      await Promise.all(groupPromises);
      return { message: 'Group created successfully' };
    } catch (error) {
      throw error
    }
  }

  async usersToContainerGroup(userToGroupDto: UserToContainerGroupDto, header: any) {
    try {
      const { realm , authorization, customRoleType} = header;
      const access_token = await this.utilsService.getAdminToken();
      const { userIdArray, groupId, containerId, containerType, processType } = userToGroupDto;
      const searchField = `_${containerType}_${containerId}`;

            if (customRoleType && customRoleType == 2) {
          const workSpaceUrl = await this.configService.get('WORKSPACE_URL');
      const groups =
       await this.httpService.get(workSpaceUrl+'/get/groups/i/manage', { Authorization: header.authorization , userId:header.userid });
         if (!groups || groups.length == 0 || !groups.includes(groupId)) {
           throw new HttpException('You are not allowed to make admin for this group', 403);
           //console.log("group_id:"+groupId+" için yetkiniz yok");
           //return;
         }
      }

      // Check if the group has permission
      const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
      const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
      if (!groupForAuth.name.includes(searchField)) {
        throw new HttpException(has_no_permission(), 403);
      }

      // Add or remove users from the group based on processType
      switch (processType) {
        case ProcessType.ADD:
          for (const user of userIdArray) {
            const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user.id, groupId);
            await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });

            await this.httpService
              .post(
                `${this.configService.get('WORKORDER_URL')}/container/addUsersToContainerGroup`,
                { userIdArray: [user], groupId, containerId, containerType },
                { authorization },
              )
              .catch(async (err) => {
                const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user.id, groupId);
                await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });
                throw err;
              });
          }

          break;

        default:
          for (const user of userIdArray) {
            const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user.id, groupId);
            await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });

            const createdByKafkaObject = {
              groupId,
              userIdArray: [user],
              containerId,
              containerType,
            };

            await this.httpService
              .delete(
                `${this.configService.get('WORKORDER_URL')}/container/deleteUsersFromGroup`,
                { authorization },
                createdByKafkaObject,
              )
              .catch(async (err) => {
                const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user.id, groupId);
                await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });
                throw err;
              });
            // switch (containerType) {
            //   case ContainerType.FOLDER:
            //     await this.kafkaService.producerSendMessage(
            //       'deleteUsersFromFolderGroup',
            //       JSON.stringify(createdByKafkaObject),
            //     );
            //     break;

            //   case ContainerType.PROJECT:
            //     await this.kafkaService.producerSendMessage(
            //       'deleteUsersFromProjectGroup',
            //       JSON.stringify(createdByKafkaObject),
            //     );

            //     break;

            //   default:
            //     await this.kafkaService.producerSendMessage(
            //       'deleteUsersFromWorkSpaceGroup',
            //       JSON.stringify(createdByKafkaObject),
            //     );
            //     break;
            // }
          }
          break;
      }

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
      throw new HttpException(error, 500);
    }
  }

  async usersToContainerGroups(userToGroupDto: UserToContainerGroupsDto, header: any) {
    try {
      const { realm ,authorization, customRoleType} = header;
      const access_token = await this.utilsService.getAdminToken();
      const { userIdArray, groupIds, containerId, containerType, processType } = userToGroupDto;

        
      let updatedGroupsCounter = 0;

      for (const groupId of groupIds) {
        let hasAuthorized = true; 
        if (customRoleType && customRoleType == 2) {
            const workSpaceUrl = await this.configService.get('WORKSPACE_URL');
        const groups =
        await this.httpService.get(workSpaceUrl+'/get/groups/i/manage', { Authorization: header.authorization , userId:header.userid})
                  .catch(async (err) => {
                    throw err;
                  });
          if (!groups || groups.length == 0 || !groups.includes(groupId)) {
            //throw new HttpException('You are not allowed to make admin for this group', 403);
            console.log("group_id:"+groupId+" için yetkiniz yok");
            hasAuthorized = false;
          }
        }



      if (hasAuthorized) {
        const searchField = `_${containerType}_${containerId}`;

        // Check if the group has permission
        const urlForGroup = await this.keycloackUrlGenerator.groupsUrlWithId(realm, groupId);
        const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });

        const url = await this.keycloackUrlGenerator.groupsUrlforMembers(realm, groupId);
        const groupMembers = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

        if (!groupForAuth.name.includes(searchField)) {
          throw new HttpException(has_no_permission(), 403);
        }

        //const groupMemberIds = new Set(groupMembers.map((member) => member.id));
        //const notInGroupMembers = userIdArray.filter((user) => !groupMemberIds.has(user.id));

        // if (notInGroupMembers.length === 0) {
        //   throw new HttpException(user_already_exist(), 400);
        // }

        // Add or remove users from the group based on processType
        switch (processType) {
          case ProcessType.ADD:
            for (const user of userIdArray) {
             
              const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user.id , groupId);
              try { //kullanıcı keycloakda yoksa patlamasın diye
                await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });
              }
              catch(e0) {}
              

              await this.httpService
                .post(
                  `${this.configService.get('WORKORDER_URL')}/container/addUsersToContainerGroup`,
                  { userIdArray: [user], groupId, containerId, containerType },
                  { authorization },
                )
                .catch(async (err) => {
                  const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user?.id , groupId);
                  try {  //kullanıcı keycloakda yoksa patlamasın diye
                    await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });
                  }
                  catch (e1) {}
                  //throw err;
                })
            }

            break;

          default:
            for (const user of userIdArray) {
      
              const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user?.id , groupId);

              try {//kullanıcı keycloakda yoksa patlamasın diye
                    await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` });
              }
              catch(e2) {}
               
             
              
              
              const createdByKafkaObject = {
                groupId,
                userIdArray: [user],
                containerId,
                containerType,
              };

              await this.httpService
                .delete(
                  `${this.configService.get('WORKORDER_URL')}/container/deleteUsersFromGroup`,
                  {authorization },
                  createdByKafkaObject,
                )
                .catch(async (err) => {
                  const url = await this.keycloackUrlGenerator.assignUserToGroupUrl(realm, user?.id , groupId);
                  try {//kullanıcı keycloakda yoksa patlamasın diye
                     await this.httpService.put(url, {}, { Authorization: `Bearer ${access_token}` });
                  }
                  catch(e3) {}  
                  //throw err;
                });
            }
            break;
        }
        updatedGroupsCounter++;
       }

      }
      if (updatedGroupsCounter > 0) {
         return { success: true };
      }
      throw new HttpException('You are not allowed to make admin for this group', 403);
      //return { success: false };
      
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
          default:
            throw new HttpException(error.message, 500);
        }
      }
      throw new HttpException(error, 500);
    }
  }





  async rolesToContainerAssignee(rolesForGroupDto: RolesForContainerAssigneeDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();

      const { containerId, assigneeId, assigneeType, containerType, roles, processType, operationalType } =
        rolesForGroupDto;
      const clientId = await this.getClientId(header);
      const searchField = `_${containerType}_${containerId}`;
      let assigneeRoles;
      switch (assigneeType) {
        case AssigneeType.GROUP:
          // Check if the group has permission
          const groupUrl = await this.keycloackUrlGenerator.groupsUrlWithId(realm, assigneeId);
          let groupForAuth = await this.httpService.get(groupUrl, { Authorization: `Bearer ${access_token}` });
          if (!groupForAuth || !groupForAuth.name.includes(searchField)) {
            throw new HttpException(has_no_permission(), 403);
          }

          // Check each role for permission and then add or remove roles accordingly
          const rolesUrl = await this.keycloackUrlGenerator.groupsUrlForRoles(realm, assigneeId, clientId);

          for (const role of roles) {
            const roleUrl = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, clientId, role.name, true);
            const roleForAuth = await this.httpService.get(roleUrl, { Authorization: `Bearer ${access_token}` });
            if (!roleForAuth[0].name.includes(searchField)) {
              throw new HttpException(has_no_permission(), 403);
            }
          }

          // Add or remove roles based on processType
          if (processType === ProcessType.ADD) {
            await this.httpService.post(rolesUrl, roles, { Authorization: `Bearer ${access_token}` });
          } else {
            await this.httpService.delete(rolesUrl, { Authorization: `Bearer ${access_token}` }, roles);
          }

          // Return updated group roles
          assigneeRoles = await this.getRolesOfAssignee(
            {
              assigneeId,
              assigneeType,
              containerId,
              containerType,
            },
            header,
          );
          break;

        default:
          // For user roles, add or remove roles based on processType
          const userRolesUrl = await this.keycloackUrlGenerator.addRolesToUserUrl(realm, assigneeId, clientId);
          if (processType === ProcessType.ADD) {
            await this.httpService.post(userRolesUrl, roles, { Authorization: `Bearer ${access_token}` });
          } else {
            await this.httpService.delete(userRolesUrl, { Authorization: `Bearer ${access_token}` }, roles);
          }

          // Return updated user roles
          assigneeRoles = await this.getRolesOfAssignee(
            {
              assigneeId,
              assigneeType,
              containerId,
              containerType,
            },
            header,
          );
          break;
      }
      return assigneeRoles;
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

  async getRolesOfAssignee(getContainerAssigneeRolesDto: GetContainerAssigneeRolesDto, header) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { assigneeType, assigneeId, containerId, containerType } = getContainerAssigneeRolesDto;
      const clientId = await this.getClientId(header);
      const searchField = `_${containerType}_${containerId}`;
      let roles;
      switch (assigneeType) {
        case AssigneeType.USER:
          const getUserRolesUrl = await this.keycloackUrlGenerator.getRolesOfUserUrl(realm, assigneeId, clientId);
          const getUserRoles = await this.httpService.get(getUserRolesUrl, { Authorization: `Bearer ${access_token}` });
          roles = getUserRoles.filter((userRole) => userRole.name.includes(searchField));
          break;

        default:
          const urlForGroup = await this.keycloackUrlGenerator.getRolesOfGroupUrl(realm, assigneeId, clientId);
          const groupForAuth = await this.httpService.get(urlForGroup, { Authorization: `Bearer ${access_token}` });
          roles = groupForAuth.filter((groupRole) => groupRole.name.includes(searchField));
          break;
      }
      return roles;
    } catch (error) {
      if (error.response?.message?.response) {
        let keycloakError = error.response?.message?.response;
        throw new HttpException(keycloakError.data?.error, 500);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async deleteRolesFromContainer(containerRolesDto: ContainerRolesDto, header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const { containerId, containerType } = containerRolesDto;
      const clientId = await this.getClientId(header);
      const searchField = `_${containerType}_${containerId}`;
      const url = await this.keycloackUrlGenerator.rolesUrl(realm, clientId);

      // Get existing roles for the client
      const existingRoles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      // Find roles to delete
      const rolesToDelete = existingRoles.filter((role) => role.name.includes(searchField)).map((role) => role);
      // Delete roles
      const deleteUrl = await this.keycloackUrlGenerator.rolesUrl(realm, clientId);
      await Promise.all(rolesToDelete.map((role) => this.httpService.delete(deleteUrl + role.name, { Authorization: `Bearer ${access_token}` })));

      return 'Roles deleted successfully';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

 
}

