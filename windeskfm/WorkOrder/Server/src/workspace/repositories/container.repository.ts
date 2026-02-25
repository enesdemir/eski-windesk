import { Injectable, HttpException, Inject, forwardRef } from '@nestjs/common';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ContainerInterface } from 'src/common/interface/workorder.interface';
import { UsersOfWorkspaceRelationName } from 'src/common/const/user.and.usergroup.enum';
import { UserGroupVirtual, UserGroupVirtualOgm } from 'src/common/baseobject/virtual.node';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { ConfigService } from '@nestjs/config';
import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  filterArrayForEmptyString,
  Neo4jService,
} from '@signumtte/sgnm-neo4j';
import {
  AddGroupToContainerDto,
  AddUserToContainerGroupDto,
  ContainerType,
  DeleteUserToContainerGroupDto,
  UpdateGroupToContainerDto,
} from '../dto/all-workspace-user.dtos';

const moment = require('moment');

import { Document } from '../entities/document.entity';

import { v4 as uuidv4 } from 'uuid';
import {
  group_already_exists_in_this_workspace,
  group_already_exists_in_this_workspace_object,
  group_not_found,
  group_not_found_object,
  user_already_exists_in_this_workspace_group,
  user_not_found_in_workspace,
  user_not_found_in_workspace_object,
  workspace_not_found_object,
  workspace_not_found,
  users_not_found_of_user_group_object,
  user_group_has_relation_object,
} from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';

import { OgmService } from 'src/ogm/ogm.service';
import { NOT_UPLOADED_SUCCESFULLY, WRONG_FILE_TYPE } from '../exceptions/configService.exceptions';
import { CreateDocumentToContainerDto } from '../dto/container.dto';
import { CustomTreeError } from 'src/common/const/custom.error.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { SocketTypeEnum } from 'src/common/const/socket.type.enum';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { WorkSpaceModelClass } from '../model/workspace.model';

function generateUuid() {
  return uuidv4();
}

const FormData = require('form-data');

/**
 * WorkOrder Repository For Database Reactions
 */

@Injectable()
export class ContainerRepository extends WorkSpaceModelClass implements ContainerInterface {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    private readonly httpService: HttpRequestHandler,

    private readonly configService: ConfigService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) { super(ogmService)}

  //checked snd updated for localdatetime
  async addGroupToContainer(data: AddGroupToContainerDto, header) {
    try {
      const { authorization } = header;
      const { groupForResponse, containerId, containerType, operationalType, ...groupWorkOrderProps } = data;

      const isContainerExists = await this.neo4jService.findByIdAndFiltersWithoutError(+containerId, [containerType], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!isContainerExists) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);

      await Promise.all(
        groupForResponse.map(async (group: { name: string; id: string }) => {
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
            { referenceId: group.id, isDeleted: false, isCanceled: false },
            relationType,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (!checkContainerUserGroup.length) {
            const newObject = new UserGroupVirtualOgm();
            newObject.url = `${process.env.USER_URL}/groups/${group.id}`;

            const userGroupVirtualNode = await this.neo4jService.createNode(
              {
                ...newObject,
                referenceLabel: [Neo4jLabelEnum.USER_GROUP],
                name: group.name.includes('_') ? group.name.split('_')[0] : group.name,
                referenceId: group.id,
              },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
            );
            console.log(userGroupVirtualNode);

            await this.userGroupVirtualWorkSpaceModel.update({
                where: {id:userGroupVirtualNode.identity.low, isCanceled:false, isDeleted:false},
                update: {
                  isDefault: groupWorkOrderProps?.isDefault,
                  email: groupWorkOrderProps?.email,
                },
                connect: {
                  issueRequestType: [{
                    where: {node: {code: groupWorkOrderProps?.requestType, isCanceled: false, isDeleted: false}},
             
                      edge: {isCanceled:false, isDeleted: false, createdAt: currentDateTimeAsUTC},
                    
                  }]
                }
                 

             })

            return await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              isContainerExists.identity.low,
              isContainerExists.labels,
              { isDeleted: false, isCanceled: false },
              userGroupVirtualNode.identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false },
              relationType,
              { isDeleted: false, isCanceled: false },
            );

            
          }
        }),
      );
      return { success: true };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  //checked for localdatetime
  async updateWorkSpaceGroupName(data: UpdateGroupToContainerDto) {
    try {
      //data.email="r@e.com";
      //data.isDefault = false;
      //data.requestType = 'S11';
      
      const { groupName, referenceId, email, requestType, isDefault } = data;
        let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);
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
        
        const groupNode = await this.userGroupVirtualWorkSpaceModel.find({
          where: {id:isGroupExists[0].get('n').identity.low, isCanceled:false, isDeleted:false},
          selectionSet: `
            {
              issueRequestTypeConnection(where: {node: {isCanceled: false, isDeleted: false}, edge: {isCanceled: false, isDeleted: false}}) {
                edges {
                  node {
                    code
                  }
                }
              }
            }
          `
        }); 

        await this.neo4jService.updateByIdAndFilter(
          isGroupExists[0].get('n').identity.low,
          isGroupExists[0].get('n').labels,
          {},
          [],
          { name: groupName },
        );

        await this.userGroupVirtualWorkSpaceModel.update({
            where: {id:isGroupExists[0].get('n').identity.low, isCanceled:false, isDeleted:false},
            update: {
              isDefault: isDefault ? isDefault : false,
              email: email,
              issueRequestType: groupNode?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node?.code &&
              requestType &&
              groupNode?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node?.code !== requestType ?
              [{
                where: {node: {code: groupNode?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node?.code, isCanceled: false, isDeleted: false},
                        edge: {isCanceled:false, isDeleted: false},
              },
              update: {edge: {isDeleted: true, updatedAt: currentDateTimeAsUTC}}
            }]: []
            },

            connect: {
              
              issueRequestType: requestType && ( !groupNode?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node?.code || 
              requestType != groupNode?.[0]?.issueRequestTypeConnection?.edges?.[0]?.node?.code) ?
                 [{
                  where : {node: {code: requestType, isCanceled: false, isDeleted: false}},
                   edge: {isCanceled:false, isDeleted: false, createdAt: currentDateTimeAsUTC}
                 }]: []
               }
            
            

          })

      }
      return { success: true };
    } catch (error) {
      throw error;
    }
  }
  //checked for localdatetime
  async addUsersToContainerGroup(data: AddUserToContainerGroupDto, header) {
    try {
      const { authorization, realm } = header;
      const { userIdArray, containerId, containerType } = data;
      let { groupId } = data;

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

      let checkContainerUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
        +containerId,
        [containerType],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { referenceId: groupId, isDeleted: false, isCanceled: false },
        relationType,
        { isDeleted: false, isCanceled: false },
        1,
      );
       if (checkContainerUserGroup?.length == 0) {
         throw new HttpException("User Group not found", 404);
       }

       const systemUsers = await this.neo4jService.findChildrensByIdAndFilters(
            +containerId,
            [],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, isSystemUser: true },
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );
        
        if (systemUsers?.length > 0) {
            for (let user in systemUsers) {
              userIdArray.push({ id: systemUsers[user].get('children').properties.referenceId });
            }
          }   
  
       
      

      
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

          if (isUserExistsInWorkSpace.length > 0) {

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
  //checked for localdatetime
  async addDocumentToContainer(data: CreateDocumentToContainerDto, file: Express.Multer.File, header) {
    try {
      let documents = [];
      const { realm, authorization } = header;
      let { name, containerId, containerType, description, tag } = data;
      const documentsFormdata = new FormData();

      // if (!file.mimetype.includes('json')) {
      //   WRONG_FILE_TYPE();
      // }
      const isContainerExists = await this.neo4jService.findByIdAndFiltersWithoutError(+containerId, [containerType], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!isContainerExists) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      documentsFormdata.append('documents', file.buffer, { filename: file.originalname } as any);
      documentsFormdata.append('realmName', realm.toLowerCase());
      //   documentsFormdata.append('folderName', 'documents/mobile/languageFile/' + versionNo + '/' + language);

      documents.push(documentsFormdata);
      const resDocuments = await this.uploadFiles(documentsFormdata, authorization);

      if (!resDocuments.uploadedFiles) {
        NOT_UPLOADED_SUCCESFULLY();
      }
      const url = resDocuments.uploadedFiles[0].url;

      const documentNodeEntity = new Document();
      documentNodeEntity.url = url;
      documentNodeEntity.name = name;
      const documentFinalObject = assignDtoPropToEntity(documentNodeEntity, CreateDocumentToContainerDto);

      const createdDocumentNode = await this.neo4jService.createNode(documentFinalObject, [Neo4jLabelEnum.DOCUMENT]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        containerId,
        [containerType],
        { isDeleted: false, isActive: true },
        createdDocumentNode.id,
        createdDocumentNode.labels,
        { isDeleted: false },
        RelationName.ATTACHEDDOCUMENTS,
        { isDeleted: false },
      );
    } catch (error) {
      console.log(error);

      throw new Error(error);
    }
  }
  //checked for localdatetime
  async uploadFiles(formData: any, authorization: any) {
    try {
      const res = await this.httpService.post(await this.configService.get('MINIO_URL'), formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });
      return res;
    } catch (error) {
      if (error?.response?.code === CustomTreeError.OTHER_MICROSERVICE_ERROR) {
        NOT_UPLOADED_SUCCESFULLY();
      }
      throw new HttpException(error, 500);
    }
  }
  //checked for localdatetime
  async deleteUsersFromGroup(data: DeleteUserToContainerGroupDto) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { groupId, userIdArray, containerId, containerType } = data;

      const relationType =
        containerType == ContainerType.WORKSPACE
          ? UsersOfWorkspaceRelationName.USER_GROUP
          : containerType == ContainerType.FOLDER
          ? UsersOfWorkspaceRelationName.FOLDER
          : UsersOfWorkspaceRelationName.PROJECT;

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(+containerId, [containerType], {
        isDeleted: false,
        isCanceled: false,
      });

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const checkWorkSpaceUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
        +containerId,
        [containerType],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { referenceId: groupId, isDeleted: false, isCanceled: false },
        relationType,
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
            { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
            UsersOfWorkspaceRelationName.MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );
          // BURADAYIMg
          if (user.length > 0) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              checkWorkSpaceUserGroup[0].get('children').identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
              { isDeleted: false, isCanceled: false, referenceId: groupId },
              user[0].get('children').identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );
          } else {
            throw new HttpException(users_not_found_of_user_group_object(''), 400);
          }
        }

        // socket-event
        // const kafkaObject = {
        //   userIdArray,
        //   type: SocketTypeEnum.WorkSpace_Group_Users_Refetch,
        //   payload: {
        //     success: true,
        //   },
        // };
        // await this.kafkaService.producerSendMessage('socket-event', JSON.stringify(kafkaObject));
      }
    } catch (error) {
      throw error;
    }
  }

  async deleteContainerGroup(containerType: ContainerType, groupId: string, containerId: string, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { authorization, realm } = header;
      const containerTypeToLabel = {
        [ContainerType.WORKSPACE]: [Neo4jLabelEnum.WORK_SPACE],
        [ContainerType.FOLDER]: [Neo4jLabelEnum.FOLDER],
        [ContainerType.PROJECT]: [Neo4jLabelEnum.PROJECT],
      };

      const isContainerExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +containerId,
        containerTypeToLabel[containerType],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isContainerExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const realationToLabel = {
        [ContainerType.WORKSPACE]: UsersOfWorkspaceRelationName.USER_GROUP,
        [ContainerType.FOLDER]: UsersOfWorkspaceRelationName.FOLDER,
        [ContainerType.PROJECT]: UsersOfWorkspaceRelationName.PROJECT,
      };

      const hasChild = await this.neo4jService.findChildrensByIdAndFilters(
        +containerId,
        containerTypeToLabel[containerType],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { referenceId: groupId, isDeleted: false, isCanceled: false },
        realationToLabel[containerType],
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (hasChild.length == 0) {
        throw new HttpException(group_not_found_object(), 404);
      }

      const hasRelationship = await this.findAllRelationsByRelationArray(
        hasChild[0]['_fields'][1].labels,
        { isDeleted: false, isCanceled: false, referenceId: hasChild[0]['_fields'][1].properties.referenceId },
        { isDeleted: false, isCanceled: false },
        [RelationName.SLA_APPROVER, RelationName.SLA_NEXT_APPROVER_GROUP, RelationName.WILL_ASSIGN_TO],
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (hasRelationship.length > 0) {
        throw new HttpException(user_group_has_relation_object(''), 404);
      } else {
        await this.neo4jService.updateByLabelAndFilter(
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, key: hasChild[0]['_fields'][1].properties.key },
          [],
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );

        await this.httpService
          .delete(`${await this.configService.get('USER_URL')}/groups/${groupId}`, {
            authorization,
          })
          .catch(async (err) => {
            // rollback
            await this.neo4jService.updateByLabelAndFilter(
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
              { isDeleted: true, isCanceled: false, key: hasChild[0]['_fields'][1].properties.key },
              [],
              { isDeleted: false, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );

            throw err;
          });
      }
    } catch (error) {
      throw error;
    }
  }

  // * kütüphaneye eklenecek
  async findAllRelationsByRelationArray(
    root_labels: Array<string> = [],
    root_filters: object = {},
    children_filters: object = {},
    relation_names: string[] = [],
    relation_filters: object = {},
    relation_depth: number | '',
    databaseOrTransaction?: string,
  ) {
    try {
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);

      let cypher;
      let response;

      cypher =
        `MATCH p=(n ` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r :${await this.neo4jService.relationArray(relation_names)}*1..${relation_depth} ` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '3') +
        `]-(m` +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters) +
        ` RETURN n as parent,m as children`;

      children_filters = changeObjectKeyName(children_filters);
      relation_filters = changeObjectKeyName(relation_filters, '3');
      const parameters = {
        ...root_filters,
        ...children_filters,
        ...relation_filters,
      };
      response = await this.neo4jService.write(cypher, parameters, databaseOrTransaction);

      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
}
