// let currentDateTimeAsUTC = getCurrentTimeForTimeZone('UTC');  //Localdatetime format for this service (V2 of this method)

import { identity } from 'rxjs';
import { Injectable, HttpException, HttpStatus, Inject, forwardRef } from '@nestjs/common';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';

import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { WorkSpace } from '../entities/workSpace.entity';
import { WorkOrderInterface } from 'src/common/interface/workorder.interface';
import { UsersOfWorkspaceRelationName } from 'src/common/const/user.and.usergroup.enum';
import { ProcessType, UserDto, UserGroupDto, UsersAdminToUserGroupDto } from '../dto/user-or-usergroup.dto';
import { BaseOfVirtualNode } from 'src/common/baseobject/base.virtual.node.object';
import { UserGroupVirtual, UserGroupVirtualOgm, UserVirtual, UserVirtualOgm } from 'src/common/baseobject/virtual.node';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';

import { ConfigService } from '@nestjs/config';

import {
  assignDtoPropToEntity,
  changeObjectKeyName,
  CustomNeo4jError,
  dynamicFilterPropertiesAdder,
  dynamicFilterPropertiesAdderAndAddParameterKey,
  dynamicLabelAdder,
  dynamicNotLabelAdder,
  dynamicOrderByColumnAdder,
  dynamicUpdatePropertyAdder,
  filterArrayForEmptyString,
  find_with_children_by_realm_as_tree__find_by_realm_error,
  library_server_error,
  Neo4jService,
  parent_of_child_not_found,
  required_fields_must_entered,
  tree_structure_not_found_by_realm_name_error,
} from '@signumtte/sgnm-neo4j';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';

import { NodeRelationHandler } from 'src/common/class/node.relation.dealer';
import { VirtualNodeHandler } from 'src/common/class/virtual.node.dealer';
import { CustomWorkOrderError } from 'src/common/const/custom.error.enum';
import { has_children_error, node_not_found, wrong_parent_error } from 'src/common/const/custom.error.object';

import { RelationName } from 'src/common/const/relation.name.enum';
('src/common/func/virtual.node.props.functions');

import {
  AssetNotFoundException,
  FacilityStructureNotFountException,
  WorkspaceNotFoundException,
} from 'src/common/notFoundExceptions/not.found.exception';
import {
  AddUserGroupToFolderDto,
  AddUserGroupToProjectDto,
  AddUserGroupToWorkSpaceDto,
  AddUsersToFolderGroupDto,
  AddUsersToProjectGroupDto,
  AddUserToFolderDto,
  AddUserToProjectDto,
  AddUserToWorkSpaceGroupDto,
  ContainerType,
} from '../dto/all-workspace-user.dtos';
import { CreateWorkSpaceDto, UserCreateArrayDto, WorkSpaceWorkFlow } from '../dto/create-workspace.dto';
import { UpdateWorkSpaceDto } from '../dto/update-workspace.dto';
import { CreateFolderDto } from '../dto/create-folder.dto';
import { UpdateFolderDto } from '../dto/update-folder.dto';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { Folder } from '../entities/folder.entity';
import { PaginationParams } from 'src/common/dto/pagination.query';
const moment = require('moment');
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { BufferedFile } from 'src/common/interface/file.model';
import { Document } from '../entities/document.entity';
import { FilterPropertiesType } from '@signumtte/sgnm-neo4j/dist/constant/filter.properties.type.enum';
import { CreateFileDto } from 'src/common/commonDto/create.file.dto';
import { CreateDocumentDto } from '../dto/create-document.dto';
import { CronJobs } from '../entities/cronJobs.entity';
import { IdentifierLabelPaginationDto } from 'src/common/commonDto/identifier.label.pagination.dto';
import { SearchStringRepository } from 'src/common/class/search.string.from.nodes.dealer';
import { NodeLabels, RelationNames } from 'src/common/interface/auth.interface';
import { LazyLoadingRepository } from 'src/common/class/lazyLoading.dealer';
import { LazyLoadingDto } from '../dto/lazy.loading.dto';
import { LazyLoadingPathIdDto } from 'src/common/dto/lazy.loading.path.id';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { WorkFlow } from 'src/workflow/entities/workflow.entity';
import { v4 as uuidv4 } from 'uuid';
import {
  folder_not_found,
  folder_not_found_in_workspace,
  folder_not_found_in_workspace_object,
  folder_not_found_object,
  group_already_exists_in_this_folder,
  group_already_exists_in_this_folder_object,
  group_already_exists_in_this_project,
  group_already_exists_in_this_project_object,
  group_already_exists_in_this_workspace,
  group_already_exists_in_this_workspace_object,
  group_not_found,
  group_not_found_object,
  project_not_found,
  project_not_found_in_workspace,
  project_not_found_in_workspace_object,
  project_not_found_object,
  users_not_found_of_user_group,
  users_not_found_of_user_group_object,
  user_already_exists_in_this_folder,
  user_already_exists_in_this_folder_group,
  user_already_exists_in_this_folder_group_object,
  user_already_exists_in_this_folder_object,
  user_already_exists_in_this_project,
  user_already_exists_in_this_project_group,
  user_already_exists_in_this_project_group_object,
  user_already_exists_in_this_project_object,
  user_already_exists_in_this_workspace,
  user_already_exists_in_this_workspace_group,
  user_already_exists_in_this_workspace_group_object,
  user_already_exists_in_this_workspace_object,
  user_not_found_in_workspace,
  user_not_found_in_workspace_object,
  workspace_not_found_object,
  workspace_not_found,
  user_not_found_in_folder,
  user_not_found_in_folder_object,
  user_not_found_in_project,
  user_not_found_in_project_object,
  startdate_must_be_valid,
  startdate_must_be_valid_object,
  user_has_relation,
  user_has_relation_object,
  user_group_has_relation,
  user_group_has_relation_object,
} from 'src/common/const/custom.user.error';
import { CustomUserError } from 'src/common/const/custom.user.enum';
import { GrpcMethodStreamingType, RpcException } from '@nestjs/microservices';
import { queryObjectType } from '@signumtte/sgnm-neo4j/dist/dtos/dtos';
import { Project } from '../entities/project.entity';
import { WorkSpaceModelClass } from '../model/workspace.model';
import { OgmService } from 'src/ogm/ogm.service';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { h } from '@breejs/later';
import { ref } from 'joi';

function generateUuid() {
  return uuidv4();
}

const FormData = require('form-data');

/**
 * WorkOrder Repository For Database Reactions
 */

@Injectable()
export class WorkSpaceRepository extends WorkSpaceModelClass implements WorkOrderInterface<WorkSpace> {
  /**
   * Inject Mongoose User Model
   */
  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    private readonly kafkaService: NestKafkaService,
    private readonly httpService: HttpRequestHandler,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly nodeRelationHandler: NodeRelationHandler,
    private readonly configService: ConfigService,
    private readonly virtualNodeHandler: VirtualNodeHandler,
    private readonly searchStringRepository: SearchStringRepository,
    private readonly lazyLoadingDealer: LazyLoadingRepository,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async getUsersOrUserGroupsOfContainer(idLabel: IdentifierLabelDto, header) {
    //container --> worspace, folder, project etc.

    try {
      const { realm, authorization, language } = header;

      const listAll = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +idLabel.identifier,
        idLabel.label,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false },
        [Neo4jLabelEnum.ROOT],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      const list = [];
      for (let index = 0; index < listAll.length; index++) {
        if (
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.TASK) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.SUPPORT_MAIN) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.MAINTENANCE_MAIN) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.SUPPORT_MAINS) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.MAINTENANCE_MAINS) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.ROOT) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.WORKSPACE_SUPPORT_MAIN) &&
          !listAll[index].get('parent').labels.includes(Neo4jLabelEnum.WORKSPACE_MAINTENANCE_MAIN)
        ) {
          list.push(listAll[index]);
        }
      }

      if (list?.length > 0) {
        let i = 0;
        list.forEach((item) => {
          if (item.get('parent').properties.realm && item.get('parent').properties.realm == realm) {
            i = 1;
          }
        });
        if (i == 0) {
          throw new HttpException('Ana düğüm bulunamadı.', HttpStatus.NOT_FOUND);
        }
      } else {
        throw new HttpException('Düğüm bulunamadı.', HttpStatus.NOT_FOUND);
      }

      //En yakın üst node' a bağlı userGrouplar
      let groupsNode = [];
      let relationName = '';
      let firstId;
      let firstLabel;

      if (groupsNode.length == 0) {
        if (list[0].get('children').labels.includes(Neo4jLabelEnum.FOLDER)) {
          relationName = RelationName.USING_FOLDER_AS_USER_GROUP;
        } else if (list[0].get('children').labels.includes(Neo4jLabelEnum.PROJECT)) {
          relationName = RelationName.USING_PROJECT_AS_USER_GROUP;
        } else if (list[0].get('children').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
          relationName = RelationName.USING_WORKSPACE_AS_USER_GROUP;
        }
        if (!relationName || relationName == '') {
          firstId = list[0].get('parent').identity.low;
          firstLabel = list[0].get('parent').labels;

          if (list[0].get('parent').labels.includes(Neo4jLabelEnum.FOLDER)) {
            relationName = RelationName.USING_FOLDER_AS_USER_GROUP;
          } else if (list[0].get('parent').labels.includes(Neo4jLabelEnum.PROJECT)) {
            relationName = RelationName.USING_PROJECT_AS_USER_GROUP;
          } else if (list[0].get('parent').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
            relationName = RelationName.USING_WORKSPACE_AS_USER_GROUP;
          }
        } else {
          firstId = list[0].get('children').identity.low;
          firstLabel = list[0].get('children').labels;
        }

        const groups = await this.neo4jService.findChildrensByIdAndFilters(
          firstId,
          firstLabel,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          relationName,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (groups.length > 0 && groupsNode.length == 0) {
          groupsNode = groups;
        }
      }

      if (groupsNode.length == 0) {
        for (let index = 0; index < list.length; index++) {
          if (groupsNode.length == 0) {
            if (list[index].get('parent').labels.includes(Neo4jLabelEnum.FOLDER)) {
              relationName = RelationName.USING_FOLDER_AS_USER_GROUP;
            } else if (list[index].get('parent').labels.includes(Neo4jLabelEnum.PROJECT)) {
              relationName = RelationName.USING_PROJECT_AS_USER_GROUP;
            } else if (list[index].get('parent').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
              relationName = RelationName.USING_WORKSPACE_AS_USER_GROUP;
            }

            const parent = list[index].get('parent');
            const groups = await this.neo4jService.findChildrensByIdAndFilters(
              parent.identity.low,
              parent.labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              relationName,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (groups.length > 0 && groupsNode.length == 0) {
              groupsNode = groups;
            }
          }
        }
      }

      let grps;
      if (groupsNode.length > 0) {
        grps = groupsNode.map((item) => {
          item.get('children').properties.id = item.get('children').identity.low;
          item.get('children').properties.labels = [Neo4jLabelEnum.USER_GROUP];
          return item.get('children').properties;
        });
      }

      //////////////////////////////////////////////////////////////////////////////7
      //En yakın üst node' a bağlı user lar
      groupsNode = [];
      relationName = '';
      firstId;
      firstLabel;

      if (groupsNode.length == 0) {
        if (list[0].get('children').labels.includes(Neo4jLabelEnum.FOLDER)) {
          relationName = RelationName.HAS_MEMBER;
        } else if (list[0].get('children').labels.includes(Neo4jLabelEnum.PROJECT)) {
          relationName = RelationName.HAS_MEMBER;
        } else if (list[0].get('children').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
          relationName = RelationName.HAS_MEMBER;
        }
        if (!relationName || relationName == '') {
          firstId = list[0].get('parent').identity.low;
          firstLabel = list[0].get('parent').labels;

          if (list[0].get('parent').labels.includes(Neo4jLabelEnum.FOLDER)) {
            relationName = RelationName.HAS_MEMBER;
          } else if (list[0].get('parent').labels.includes(Neo4jLabelEnum.PROJECT)) {
            relationName = RelationName.HAS_MEMBER;
          } else if (list[0].get('parent').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
            relationName = RelationName.HAS_MEMBER;
          }
        } else {
          firstId = list[0].get('children').identity.low;
          firstLabel = list[0].get('children').labels;
        }

        const groups = await this.neo4jService.findChildrensByIdAndFilters(
          firstId,
          firstLabel,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          relationName,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (groups.length > 0 && groupsNode.length == 0) {
          groupsNode = groups;
        }
      }

      if (groupsNode.length == 0) {
        for (let index = 0; index < list.length; index++) {
          if (groupsNode.length == 0) {
            if (list[index].get('parent').labels.includes(Neo4jLabelEnum.FOLDER)) {
              relationName = RelationName.HAS_MEMBER;
            } else if (list[index].get('parent').labels.includes(Neo4jLabelEnum.PROJECT)) {
              relationName = RelationName.HAS_MEMBER;
            } else if (list[index].get('parent').labels.includes(Neo4jLabelEnum.WORK_SPACE)) {
              relationName = RelationName.HAS_MEMBER;
            }

            const parent = list[index].get('parent');
            const groups = await this.neo4jService.findChildrensByIdAndFilters(
              parent.identity.low,
              parent.labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
              { isDeleted: false, isCanceled: false },
              relationName,
              { isDeleted: false, isCanceled: false },
              1,
            );
            if (groups.length > 0 && groupsNode.length == 0) {
              groupsNode = groups;
            }
          }
        }
      }

      let users;
      if (groupsNode.length > 0) {
        users = groupsNode.map((item) => {
          item.get('children').properties.id = item.get('children').identity.low;
          item.get('children').properties.labels = [Neo4jLabelEnum.USER];
          return item.get('children').properties;
        });
      }

      if (grps?.length > 0) {
        for (let z = 0; z < grps.length; z++) {
          const groupUsers = await this.neo4jService.findChildrensByIdAndFilters(
            grps[z].id,
            grps[z].labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false, isCanceled: false },
            RelationName.HAS_MEMBER,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (groupUsers.length > 0) {
            for (let t = 0; t < groupUsers.length; t++) {
              let p = 0;
              for (let r = 0; r < users.length; r++) {
                if (groupUsers[t].get('children').identity.low == users[r].id) {
                  p = 1;
                }
              }
              if (p == 0) {
                groupUsers[t].get('children').properties.id = groupUsers[t].get('children').identity.low;
                groupUsers[t].get('children').properties.labels = groupUsers[t].get('children').labels;
                users.push(groupUsers[t].get('children').properties);
              }
            }
          }
        }
      }

      return { userGroups: grps, users: users };
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
          throw new HttpException(error, 500);
        }
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async removeUserFromAWorkSpace(id: string, userId: string, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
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
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!hasChild) {
        throw new HttpException(user_not_found_in_workspace_object(''), 404);
      }

      // NEW
      const deletedNode = await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        hasChild[0]['_fields'][1].identity.low,
        hasChild[0]['_fields'][1].labels,
        {},
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
      );
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async removeUserGroupFromAWorkSpace(id: string, userGroupId: string, header) {
    try {
      const { userid } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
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
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { referenceId: userGroupId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER_GROUP,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!hasChild && hasChild.length == 0) {
        throw new HttpException(group_not_found_object(), 404);
      }

      // NEW
      await this.neo4jService.updateByIdAndFilter(
        hasChild[0]['_fields'][1].identity.low,
        hasChild[0]['_fields'][1].labels,
        {},
        hasChild[0]['_fields'][1].labels,
        { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
      );

      // NEW - find and update children relationships
      const areUsersExistInThisGroup = await this.neo4jService.findChildrensByLabelsAndFilters(
        hasChild[0]['_fields'][1].labels,
        { referenceId: hasChild[0]['_fields'][1].properties.referenceId },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (areUsersExistInThisGroup.length > 0) {
        for (let index = 0; index < areUsersExistInThisGroup.length; index++) {
          await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
            hasChild[0]['_fields'][1].identity.low,
            hasChild[0]['_fields'][1].labels,
            {},
            areUsersExistInThisGroup[index]['_fields'][1].identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            UsersOfWorkspaceRelationName.MEMBER,
            { isDeleted: false, isCanceled: false },
            { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
          );
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addDefaultWorkSpace(id: string, userId: string, header, isNewUser?: boolean) {
    try {
      const { authorization, userid, realm } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
        usersNode[0].get('n').identity.low,
        usersNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false, referenceId: userId },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!isUserExistsInUsers || isUserExistsInUsers.length == 0) {
        const url = await this.configService.get('USER_URL');
        await this.userMainModel.update({
          where: {
            isCanceled: false,
            isDeleted: false,
            realm: realm,
          },
          connectOrCreate: {
            childs: [
              {
                where: { node: { referenceId: userId } },
                onCreate: {
                  node: {
                    canDelete: true,
                    createdAt: currentDateTimeAsUTC,
                    isCanceled: false,
                    isDeleted: false,
                    key: generateUuid(),
                    referenceId: userId,
                    referenceLabel: ['User'],
                    updatedAt: currentDateTimeAsUTC,
                    url: url + '/' + userId,
                    urlType: 'GET',
                  },
                  edge: { isCanceled: false, isDeleted: false },
                },
              },
            ],
          },
        });

        isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
          usersNode[0].get('n').identity.low,
          usersNode[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userId },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
      }

      const checkUserHasARelation = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      console.log('--------------------------------------------', checkUserHasARelation);
      console.log('ws iddddd', id);
      console.log('ws iddddd', userId);

      if (checkUserHasARelation.length == 0 && !isNewUser) {
        throw new HttpException(user_not_found_in_workspace_object(''), 403);
      }

      const checkIsDefaultAlreadyExists = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false, referenceId: userId },
        UsersOfWorkspaceRelationName.IS_DEFAULT,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (checkIsDefaultAlreadyExists && checkIsDefaultAlreadyExists.length > 0) {
        await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
          checkIsDefaultAlreadyExists[0]['_fields'][0].identity.low,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          checkIsDefaultAlreadyExists[0]['_fields'][1].identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.IS_DEFAULT,
          { isDeleted: false, isCanceled: false },
          { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
        );
      }

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        isWorkSpaceExists.identity.low,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        //+checkUserHasARelation[0]['_fields'][1].identity.low,
        isUserExistsInUsers[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.IS_DEFAULT,
        { isDeleted: false, isCanceled: false },
      );

      if (isNewUser) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          isWorkSpaceExists.identity.low,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          isUserExistsInUsers[0]['_fields'][1].identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
        );
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async deleteDefaultWorkSpace(id: string, userId: string, header) {
    try {
      const { realm, userid } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const checkUserHasRelation = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!checkUserHasRelation && checkUserHasRelation.length == 0) {
        throw new HttpException(user_not_found_in_workspace_object(''), 403);
      }

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        +checkUserHasRelation[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.IS_DEFAULT,
        { isDeleted: false, isCanceled: false },
        { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
      );
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addPinnedWorkSpace(id: string, userId: string, header) {
    try {
      const { authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const checkUserHasARelation = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!checkUserHasARelation && checkUserHasARelation.length == 0) {
        throw new HttpException(user_not_found_in_workspace_object(''), 403);
      }

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        isWorkSpaceExists.identity.low,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        +checkUserHasARelation[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.IS_PINNED,
        { isDeleted: false, isCanceled: false },
      );
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async deletePinnedWorkSpace(id: string, userId: string, header) {
    try {
      const { authorization, userid } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const checkUserHasARelation = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { referenceId: userId, isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!checkUserHasARelation && checkUserHasARelation.length == 0) {
        throw new HttpException(user_not_found_in_workspace_object(''), 403);
      }

      await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        +checkUserHasARelation[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        UsersOfWorkspaceRelationName.IS_PINNED,
        { isDeleted: false, isCanceled: false },
        { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
      );
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getDefaultWorkSpaceOfUser(userId: string, header) {
    try {
      const {} = header;

      const defaultWorkSpace = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false, referenceId: userId },
        UsersOfWorkspaceRelationName.IS_DEFAULT,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (defaultWorkSpace.length == 0) {
        return [];
      }
      const isDefault = defaultWorkSpace[0]['_fields'][0];

      isDefault.properties['id'] = isDefault.identity.low;
      isDefault.properties['labels'] = isDefault.labels;
      return isDefault.properties;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getPinnedWorkSpacesOfUser(userId: string, header) {
    try {
      const {} = header;

      const pinnedWorkSpace = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false, referenceId: userId },
        UsersOfWorkspaceRelationName.IS_PINNED,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (pinnedWorkSpace.length == 0) {
        return [];
      }
      const isPinned = await pinnedWorkSpace.map((item) => {
        item['_fields'][0].properties['id'] = item['_fields'][0].identity.low;
        return item['_fields'][0].properties;
      });

      return isPinned;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  /**
   add worklow to workspace
   */

  async addWorkFlowToWorkSpace(workSpaceWorkFlow: WorkSpaceWorkFlow, header) {
    try {
      const { realm, authorization, language } = header;
      const { workSpaceId, workFlowId } = workSpaceWorkFlow;

      const workFlow = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +workFlowId,
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false, realm },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const workSpaceWorkFlowMainNode = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const workflowEntity = new WorkFlow();
      workflowEntity.name = workFlow[0].get('children').properties.name;
      workflowEntity.default = workFlow[0].get('children').properties.default;


      const workFlowNode = await this.neo4jService.createNode(workflowEntity, [Neo4jLabelEnum.WORKFLOW]);
      await this.workSpaceWorkflowModel.update({
        where: {
          isCanceled: false,
          isDeleted: false,
          id: workFlowNode.identity.low,
        },
        update: {
          referenceId: workFlow[0].get('children').properties.referenceId.toNumber(),
        }
      })


      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        workSpaceWorkFlowMainNode[0].get('children').identity.low,
        workSpaceWorkFlowMainNode[0].get('children').identity.labels,
        { isDeleted: false, isCanceled: false },
        workFlowNode.identity.low,
        workFlowNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
        workFlow[0].get('children').identity.low,
        workFlowNode.identity.low,
        'PARENT_OF',
      );

      const type = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        workFlow[0].get('children').identity.low,
        workFlow[0].get('children').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.TASK_TYPE],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.DEPENDED_ON,
        { isDeleted: false, isCanceled: false },
        1,
      );

      for (let i = 0; i < type.length; i++) {
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workFlowNode.identity.low,
          workFlowNode.labels,
          { isDeleted: false, isCanceled: false },
          type[i].get('parent').identity.low,
          type[i].get('parent').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.WORKFLOW_TASK_TYPE,
          { isDeleted: false, isCanceled: false, workSpaceId: +workSpaceId },
          RelationDirection.RIGHT,
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          type[i].get('parent').identity.low,
          type[i].get('parent').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.USE,
          { isDeleted: false, isCanceled: false },
          RelationDirection.RIGHT,
        );
      }


       await this.workSpaceWorkflowModel.update({
            where: {
              isCanceled: false,
              isDeleted: false,
              id:workFlowNode.identity.low,
              referenceId: workFlowNode.properties.referenceId,
            },
            connect: {
              sourceWorkFlow: [
                {
                  where: {
                    node: {
                      isCanceled: false,
                      isDeleted: false,
                      id: workFlow[0].get('children').identity.low,
                      referenceId: workFlow[0].get('children').properties.referenceId.toNumber(),
                    },
                  },
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                  },
                },
              ],
            },
          });

          const mainStates = await this.workOrderRootModel.find({
            where: {
              isDeleted: false,
              isCanceled: false,
              realm,
            },
            selectionSet: `
            {
                parentOfWorkFlowsConnection(where: {
                    edge: {
                      isDeleted: false,
                      isCanceled: false
                    },
                    node: {
                      isDeleted: false,
                      isCanceled: false,
                      realm: "${realm}"
                    }
                  }) {
                edges {
                  node {
                    parentOfWorkFlowsConnection(where: {
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false,
                        referenceId: ${workFlow[0].get('children').properties.referenceId.toNumber()}
                      }
                    }) {
                      edges {
                        node {
                          name
                          referenceId
                          key
                          id
                          parentOfMainStatesConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isDeleted: false,
                                isCanceled: false
                              }
                            }) {
                            edges {
                              node {
                                referenceId
                                key
                                name
                                parentOfStatesConnection(where: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false
                                    }
                                  }) {
                                  edges {
                                    node {
                                      id
                                      key
                                      referenceId
                                      name
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          `,
          });

           await Promise.all(
            mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfMainStatesConnection?.edges?.map(
              async (mainState) => {
                mainState?.node?.parentOfStatesConnection?.edges?.map(async (state) => {
                  const workflowReferenceId =
                    mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection
                      ?.edges?.[0]?.node?.referenceId;
                  await this.workSpaceWorkFlowStateModel.update({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      referenceId: state?.node?.referenceId,
                      mainStatesParentOfConnection_SOME: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false,
                              isDeleted: false,
                            },
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              workFlowsParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  rootParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      realm,
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                    connect: {
                      sourceWorkState: [
                        {
                          where: {
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              referenceId: state?.node?.referenceId,
                              mainStatesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workFlowsParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      workFlowsParentOfConnection_SOME: {
                                        edge: {
                                          isCanceled: false,
                                          isDeleted: false,
                                        },
                                        node: {
                                          isCanceled: false,
                                          isDeleted: false,
                                          workSpacesParentOfConnection_SOME: {
                                            edge: {
                                              isCanceled: false,
                                              isDeleted: false,
                                            },
                                            node: {
                                              isCanceled: false,
                                              isDeleted: false,
                                              id: workFlow[0].get('children').identity.low,
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                          edge: {
                            isCanceled: false,
                            isDeleted: false,
                          },
                        },
                      ],
                    },
                  });

                  await this.workSpaceWorkFlowStateModel.update({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      isDefault: false,
                      referenceId: state?.node?.referenceId,
                      mainStatesParentOfConnection_SOME: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false,
                              isDeleted: false,
                            },
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              workFlowsParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workSpacesParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      id:workFlow[0].get('children').identity.low,
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                    connect: {
                      nextStateStates: [
                        {
                          where: {
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              isDefault: true,
                              //referenceId: state?.node?.referenceId,
                              mainStatesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workFlowsParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      referenceId: workflowReferenceId,
                                      workFlowsParentOfConnection_SOME: {
                                        edge: {
                                          isCanceled: false,
                                          isDeleted: false,
                                        },
                                        node: {
                                          isCanceled: false,
                                          isDeleted: false,
                                          workSpacesParentOfConnection_SOME: {
                                            edge: {
                                              isCanceled: false,
                                              isDeleted: false,
                                            },
                                            node: {
                                              isCanceled: false,
                                              isDeleted: false,
                                              id: workFlow[0].get('children').identity.low,
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                          edge: {
                            isCanceled: false,
                            isDeleted: false,
                          },
                          overwrite: false,
                        },
                      ],
                    },
                  });
                });
              },
            ),
          );




    } catch (error) {
      throw error;
    }
  }

  /**
   * Create method  for Workspace
   */

  async create(createData: CreateWorkSpaceDto, header) {
    try {
      const { realm, authorization, language } = header;
      const { workflows } = createData;
      let userVirtualNode;

      const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORK_SPACES], {
        isDeleted: false,
        isCanceled: false,
        realm,
      });
      if (!rootNode.length) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const workspace = new WorkSpace();
      const workspaceObject = assignDtoPropToEntity(workspace, createData);
      createData['createdBy'] = JSON.parse(header.user).id;
      delete workspaceObject['createdBy'];
      delete workspaceObject['nodeType'];
      // delete workspaceObject['category'];

      const workspaceNode = await this.neo4jService.createNode(workspaceObject, [Neo4jLabelEnum.WORK_SPACE]);

      //create kafka message
      // const createRoleToContainerkafkaMessage={containerId:workspaceNode['identity'].low,containerType:ContainerType.WORKSPACE,header}

      //to create workspace roles
      // await this.kafkaService.producerSendMessage("createRoleForContainer",JSON.stringify(createRoleToContainerkafkaMessage))

      workspaceNode['properties']['id'] = workspaceNode['identity'].low;
      const result = {
        id: workspaceNode['identity'].low,
        labels: workspaceNode['labels'],
        properties: workspaceNode['properties'],
      };
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        rootNode[0].get('n')['identity'].low,
        rootNode[0].get('n')['labels'],
        { isDeleted: false, isCanceled: false },
        workspaceNode['identity'].low,
        workspaceNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      const cronJobs = new CronJobs();
      const cronJobsNode = await this.neo4jService.createNode(cronJobs, [Neo4jLabelEnum.CRONJOBS]);

      const workFlowsNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'WorkFlows',
          isActive: true,
          canDisplay: true,
          key: generateUuid(),
        },
        ['WorkFlows'],
      );
      const resourcesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Resources',
          isActive: true,
          canDisplay: true,
          key: generateUuid(),
        },
        ['Resources'],
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        workspaceNode['identity'].low,
        workspaceNode['labels'],
        { isDeleted: false, isCanceled: false },
        cronJobsNode['identity'].low,
        cronJobsNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        workspaceNode['identity'].low,
        workspaceNode['labels'],
        { isDeleted: false, isCanceled: false },
        workFlowsNode['identity'].low,
        workFlowsNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        workspaceNode['identity'].low,
        workspaceNode['labels'],
        { isDeleted: false, isCanceled: false },
        resourcesNode['identity'].low,
        resourcesNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );
      ///////////////////////
      if (workflows?.length > 0) {
        const inputWorkFlowNodes = await Promise.all(
          workflows.map(async (item) => {
            const workFlow = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
              +item,
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WORKFLOWS],
              { isDeleted: false, isCanceled: false, realm },
              [],
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );
            return workFlow[0].get('children');
          }),
        );

        for (let i = 0; i < inputWorkFlowNodes.length; i++) {
          const workflowEntity = new WorkFlow();
          workflowEntity.name = inputWorkFlowNodes[i].properties.name;
          workflowEntity.default = inputWorkFlowNodes[i].properties.default;
          const wfObject = assignDtoPropToEntity(workflowEntity, {
            referenceId: inputWorkFlowNodes[i].properties.referenceId,
            code: inputWorkFlowNodes[i].properties.code,
          });

          // const workflowTemp = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          //   item.identity.low,
          //   item.labels,
          //   {isDeleted:false, isCanceled:false},
          //   [Neo4jLabelEnum.TASK_TYPE],
          //   {isDeleted:false, isCanceled:false},
          //   [],
          //   RelationName.DEPENDED_ON,
          //   {isDeleted:false, isCanceled:false},
          //   1
          // );

          const workFlowNode = await this.neo4jService.createNode(wfObject, [Neo4jLabelEnum.WORKFLOW]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            workFlowsNode['identity'].low,
            workFlowsNode['labels'],
            { isDeleted: false, isCanceled: false },
            workFlowNode.identity.low,
            workFlowNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            inputWorkFlowNodes[i].identity.low,
            workFlowNode.identity.low,
            'PARENT_OF',
          );

          ///////////////////////////////////////////////////// 27/5/2025////workflow-state extented_ relation ///////////////////////////////////////////////

          await this.workSpaceWorkflowModel.update({
            where: {
              isCanceled: false,
              isDeleted: false,
              id: inputWorkFlowNodes[i].identity.low,
              referenceId: inputWorkFlowNodes[i].properties.referenceId.toNumber(),
            },
            connect: {
              sourceWorkFlow: [
                {
                  where: {
                    node: {
                      isCanceled: false,
                      isDeleted: false,
                      id: workFlowNode?.identity?.low,
                      referenceId: workFlowNode?.properties?.referenceId?.toNumber(),
                    },
                  },
                  edge: {
                    isCanceled: false,
                    isDeleted: false,
                  },
                },
              ],
            },
          });

          const mainStates = await this.workOrderRootModel.find({
            where: {
              isDeleted: false,
              isCanceled: false,
              realm,
            },
            selectionSet: `
            {
                parentOfWorkFlowsConnection(where: {
                    edge: {
                      isDeleted: false,
                      isCanceled: false
                    },
                    node: {
                      isDeleted: false,
                      isCanceled: false,
                      realm: "${realm}"
                    }
                  }) {
                edges {
                  node {
                    parentOfWorkFlowsConnection(where: {
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false,
                        referenceId: ${inputWorkFlowNodes[i].properties.referenceId.toNumber()}
                      }
                    }) {
                      edges {
                        node {
                          name
                          referenceId
                          key
                          id
                          parentOfMainStatesConnection(where: {
                              edge: {
                                isCanceled: false,
                                isDeleted: false
                              },
                              node: {
                                isDeleted: false,
                                isCanceled: false
                              }
                            }) {
                            edges {
                              node {
                                referenceId
                                key
                                name
                                parentOfStatesConnection(where: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false
                                    }
                                  }) {
                                  edges {
                                    node {
                                      id
                                      key
                                      referenceId
                                      name
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          `,
          });

          await Promise.all(
            mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfMainStatesConnection?.edges?.map(
              async (mainState) => {
                mainState?.node?.parentOfStatesConnection?.edges?.map(async (state) => {
                  const workflowReferenceId =
                    mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection
                      ?.edges?.[0]?.node?.referenceId;
                  await this.workSpaceWorkFlowStateModel.update({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      referenceId: state?.node?.referenceId,
                      mainStatesParentOfConnection_SOME: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false,
                              isDeleted: false,
                            },
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              workFlowsParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  rootParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      realm,
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                    connect: {
                      sourceWorkState: [
                        {
                          where: {
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              referenceId: state?.node?.referenceId,
                              mainStatesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workFlowsParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      workFlowsParentOfConnection_SOME: {
                                        edge: {
                                          isCanceled: false,
                                          isDeleted: false,
                                        },
                                        node: {
                                          isCanceled: false,
                                          isDeleted: false,
                                          workSpacesParentOfConnection_SOME: {
                                            edge: {
                                              isCanceled: false,
                                              isDeleted: false,
                                            },
                                            node: {
                                              isCanceled: false,
                                              isDeleted: false,
                                              id: workspaceNode['identity'].low,
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                          edge: {
                            isCanceled: false,
                            isDeleted: false,
                          },
                        },
                      ],
                    },
                  });

                  await this.workSpaceWorkFlowStateModel.update({
                    where: {
                      isCanceled: false,
                      isDeleted: false,
                      isDefault: false,
                      referenceId: state?.node?.referenceId,
                      mainStatesParentOfConnection_SOME: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false,
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          workFlowsParentOfConnection_SOME: {
                            edge: {
                              isCanceled: false,
                              isDeleted: false,
                            },
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              workFlowsParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workSpacesParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      id: workspaceNode['identity'].low,
                                    },
                                  },
                                },
                              },
                            },
                          },
                        },
                      },
                    },
                    connect: {
                      nextStateStates: [
                        {
                          where: {
                            node: {
                              isCanceled: false,
                              isDeleted: false,
                              isDefault: true,
                              //referenceId: state?.node?.referenceId,
                              mainStatesParentOfConnection_SOME: {
                                edge: {
                                  isCanceled: false,
                                  isDeleted: false,
                                },
                                node: {
                                  isCanceled: false,
                                  isDeleted: false,
                                  workFlowsParentOfConnection_SOME: {
                                    edge: {
                                      isCanceled: false,
                                      isDeleted: false,
                                    },
                                    node: {
                                      isCanceled: false,
                                      isDeleted: false,
                                      referenceId: workflowReferenceId,
                                      workFlowsParentOfConnection_SOME: {
                                        edge: {
                                          isCanceled: false,
                                          isDeleted: false,
                                        },
                                        node: {
                                          isCanceled: false,
                                          isDeleted: false,
                                          workSpacesParentOfConnection_SOME: {
                                            edge: {
                                              isCanceled: false,
                                              isDeleted: false,
                                            },
                                            node: {
                                              isCanceled: false,
                                              isDeleted: false,
                                              id: workspaceNode['identity'].low,
                                            },
                                          },
                                        },
                                      },
                                    },
                                  },
                                },
                              },
                            },
                          },
                          edge: {
                            isCanceled: false,
                            isDeleted: false,
                          },
                          overwrite: false,
                        },
                      ],
                    },
                  });
                });
              },
            ),
          );

          /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

          const type = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            inputWorkFlowNodes[i].identity.low,
            inputWorkFlowNodes[i].labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false },
            [],
            RelationName.DEPENDED_ON,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (type?.length > 0) {
            await Promise.all(
              type.map(async (ty) => {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  workFlowNode.identity.low,
                  workFlowNode.labels,
                  { isDeleted: false, isCanceled: false },
                  ty.get('parent').identity.low,
                  ty.get('parent').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.WORKFLOW_TASK_TYPE,
                  { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['properties']['id'] },
                  RelationDirection.RIGHT,
                );
              }),
            );
          }
        }

        const workSpaceWorkFlowsParent = await this.neo4jService.findChildrensByIdAndFilters(
          workspaceNode['properties']['id'],
          workspaceNode['properties']['labels'],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORKFLOWS],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        let taskTypes = [];
        const workSpaceWorkFlows = await this.neo4jService.findChildrensByIdAndFilters(
          workSpaceWorkFlowsParent[0].get('children')['identity'].low,
          workSpaceWorkFlowsParent[0].get('children')['labels'],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORKFLOW],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (workSpaceWorkFlows?.length > 0) {
          for (let i = 0; i < workSpaceWorkFlows.length; i++) {
            const type = await this.neo4jService.findChildrensByIdAndFilters(
              workSpaceWorkFlows[i].get('children').identity.low,
              workSpaceWorkFlows[i].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.WORKFLOW_TASK_TYPE,
              { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['identity'].low },
              1,
            );
            if (type?.length > 0) {
              for (let i = 0; i < type?.length; i++) {
                taskTypes.push(type[i].get('children').identity.low);
              }
            }
          }
          let taskTypesUnique = Array.from(new Set(taskTypes));

          for (let i = 0; i < taskTypesUnique.length; i++) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              workspaceNode['properties']['id'],
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              taskTypesUnique[i],
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.USE,
              { isDeleted: false, isCanceled: false },
              RelationDirection.RIGHT,
            );
          }
        }
      }

      // CLASSIFIED_BY and COPIED_FROM relation creation //////////////////////////////
      const newCategoriesArr = [];
      const relationArr = [];
      const _root_idArr = [];
      const newTemplates = await this.nodeRelationHandler.getNewCategories(
        realm,
        createData['nodeType'],
        Neo4jLabelEnum.PROJECT_TYPES,
      );
      const newCategories = await this.nodeRelationHandler.getNewCategories(
        realm,
        createData['category'],
        Neo4jLabelEnum.CLASSIFICATION,
      );

      newCategoriesArr.push(newTemplates, newCategories);
      relationArr.push(RelationName.COPIED_FROM, RelationName.CLASSIFIED_BY);
      _root_idArr.push(
        { identifier: workspaceNode.identity.low, label: workspaceNode.labels },
        { identifier: workspaceNode.identity.low, label: workspaceNode.labels },
      );
      await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
      ////////////////////////////////////////////////////////////////

      const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
        usersNode[0].get('n').identity.low,
        usersNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false, referenceId: JSON.parse(header?.user)?.id },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (isUserExistsInUsers?.length == 0) {
        const newObject = new UserVirtualOgm();

        newObject.url = `${process.env.USER_URL}/${JSON.parse(header?.user)?.id}`;

        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${JSON.parse(header?.user)?.id}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        userVirtualNode = await this.neo4jService.createNode(
          {
            ...newObject,
            referenceLabel: ['User'],
            referenceId: JSON.parse(header?.user)?.id,
            name:
              userData?.properties?.firstName != '' && userData?.properties?.lastName != ''
                ? userData?.properties?.firstName + ' ' + userData?.properties?.lastName
                : '-',
            userName: userData?.properties?.username,
          },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        );

        // between users and user-virtual
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          usersNode[0].get('n').identity.low,
          usersNode[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          userVirtualNode.identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
        );

        // between workspace and user-virtual
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workspaceNode['identity'].low,
          workspaceNode['labels'],
          { isDeleted: false, isCanceled: false },
          userVirtualNode['identity'].low,
          userVirtualNode['labels'],
          { isDeleted: false, isCanceled: false },
          RelationName.CREATED_BY,
          { isDeleted: false, isCanceled: false },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workspaceNode['identity'].low,
          workspaceNode['labels'],
          { isDeleted: false, isCanceled: false },
          userVirtualNode['identity'].low,
          userVirtualNode['labels'],
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false },
        );
      } else {
        // between workspace and user-virtual
        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workspaceNode['identity'].low,
          workspaceNode['labels'],
          { isDeleted: false, isCanceled: false },
          isUserExistsInUsers[0].get('children').identity.low,
          isUserExistsInUsers[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.CREATED_BY,
          { isDeleted: false, isCanceled: false },
        );

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          workspaceNode['identity'].low,
          workspaceNode['labels'],
          { isDeleted: false, isCanceled: false },
          isUserExistsInUsers[0].get('children').identity.low,
          isUserExistsInUsers[0].get('children').labels,
          { isDeleted: false, isCanceled: false },
          RelationName.HAS_VIRTUAL_RELATION,
          { isDeleted: false, isCanceled: false },
        );
      }

      //  export class UserCreateArrayDto {
      //    @ApiProperty({
      //      isArray: true,
      //      type: UserCreateObject,
      //    })
      //    @IsOptional()
      //    @ValidateNested({ each: true })
      //    @IsArray({ always: true })
      //    @Type(() => UserCreateObject)
      //    userIdArray: UserCreateObject[];
      //  }

      const systemUsers = await this.userVirtualWorkSpaceModel.find({
        selectionSet: `{
          id
          referenceId
        }`,
        where: {
          isCanceled: false,
          isDeleted: false,
          isSystemUser: true,
          parentOfUserConnection: {
            edge: { isCanceled: false, isDeleted: false },
            node: { realm, isCanceled: false, isDeleted: false },
          },
        },
      });

     


      let systemUserIds = [];
      let sysUserFromUserService;
      if (systemUsers?.length > 0) {
        systemUserIds = systemUsers.map((item) => {
          return { id: item?.referenceId, isSystemUser: true  };
        });
       
      }
      else {
        const url = await this.configService.get('USER_URL')+'/get/system/users';
        sysUserFromUserService = await this.httpService
          .get(url, {authorization});

        if (sysUserFromUserService?.length > 0) {
           for (let i in sysUserFromUserService)  {

              // const virtualNodeControlAndCreate = await this.userMainModel.update({
              //     where: {
              //       isCanceled: false,
              //       isDeleted: false,
              //       realm,
              //     },
              //     connectOrCreate: {
              //       childs: [
              //         {
              //           where: {
              //             node: {
              //               referenceId: sysUserFromUserService[i]?.referenceId
              //             },
              //           },
              //           onCreate: {
              //             node: {
              //               referenceId:  sysUserFromUserService[i]?.referenceId,
              //               referenceLabel: ['User'],
              //               isSystemUser: true,
              //               url: `${process.env.USER_URL}/${sysUserFromUserService[i]?.referenceId}`,
              //               urlType: 'GET'

              //             },
              //             edge: { isDeleted: false, isCanceled: false },
              //           },
              //         },
              //       ],
              //     }
              //   })
              systemUserIds.push({ id: sysUserFromUserService[i]?.referenceId });

              }

            
          }

        }

        if (systemUserIds?.length > 0) {
           await this.addUserToWorkSpace({ userIdArray: systemUserIds }, workspaceNode['identity'].low, header);
     }

         await this.kafkaService.producerSendMessage(
        'create-workspace-roles-for-service-user',
        JSON.stringify({ workspaceId: workspaceNode['identity'].low }),
      );
     
      return result;
      }
     catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
          throw new HttpException(error, 500);
        }
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //  async addWorkFlowToWorkSpace(params: IdentifierLabelDto, header) {
  //   try {
  //     const { realm, authorization, language } = header;
  //     const { workflows } = createData;
  //     let userVirtualNode;

  //     const rootNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORK_SPACES], {
  //       isDeleted: false,
  //       isCanceled: false,
  //       realm,
  //     });
  //     if (!rootNode.length) {
  //       throw new HttpException(wrong_parent_error({}), 400);
  //     }

  //     const workspace = new WorkSpace();
  //     const workspaceObject = assignDtoPropToEntity(workspace, createData);
  //     createData['createdBy'] = JSON.parse(header.user).id;
  //     delete workspaceObject['createdBy'];
  //     delete workspaceObject['nodeType'];
  //     // delete workspaceObject['category'];

  //     const workspaceNode = await this.neo4jService.createNode(workspaceObject, [Neo4jLabelEnum.WORK_SPACE]);

  //     //create kafka message
  //     // const createRoleToContainerkafkaMessage={containerId:workspaceNode['identity'].low,containerType:ContainerType.WORKSPACE,header}

  //     //to create workspace roles
  //     // await this.kafkaService.producerSendMessage("createRoleForContainer",JSON.stringify(createRoleToContainerkafkaMessage))

  //     workspaceNode['properties']['id'] = workspaceNode['identity'].low;
  //     const result = {
  //       id: workspaceNode['identity'].low,
  //       labels: workspaceNode['labels'],
  //       properties: workspaceNode['properties'],
  //     };
  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       rootNode[0].get('n')['identity'].low,
  //       rootNode[0].get('n')['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       workspaceNode['identity'].low,
  //       workspaceNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false, isCanceled: false },
  //       RelationDirection.RIGHT,
  //     );

  //     const cronJobs = new CronJobs();
  //     const cronJobsNode = await this.neo4jService.createNode(cronJobs, [Neo4jLabelEnum.CRONJOBS]);

  //     const workFlowsNode = await this.neo4jService.createNode(
  //       {
  //         canDelete: false,
  //         isDeleted: false,
  //         isCanceled: false,
  //         name: 'WorkFlows',
  //         isActive: true,
  //         canDisplay: true,
  //         key: generateUuid(),
  //       },
  //       ['WorkFlows'],
  //     );
  //     const resourcesNode = await this.neo4jService.createNode(
  //       {
  //         canDelete: false,
  //         isDeleted: false,
  //         isCanceled: false,
  //         name: 'Resources',
  //         isActive: true,
  //         canDisplay: true,
  //         key: generateUuid(),
  //       },
  //       ['Resources'],
  //     );

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       workspaceNode['identity'].low,
  //       workspaceNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       cronJobsNode['identity'].low,
  //       cronJobsNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false, isCanceled: false },
  //       RelationDirection.RIGHT,
  //     );

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       workspaceNode['identity'].low,
  //       workspaceNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       workFlowsNode['identity'].low,
  //       workFlowsNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false, isCanceled: false },
  //       RelationDirection.RIGHT,
  //     );

  //     await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //       workspaceNode['identity'].low,
  //       workspaceNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       resourcesNode['identity'].low,
  //       resourcesNode['labels'],
  //       { isDeleted: false, isCanceled: false },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false, isCanceled: false },
  //       RelationDirection.RIGHT,
  //     );
  //     ///////////////////////
  //     if (workflows?.length > 0) {
  //       const inputWorkFlowNodes = await Promise.all(
  //         workflows.map(async (item) => {
  //           const workFlow = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
  //             +item,
  //             [Neo4jLabelEnum.WORKFLOW],
  //             { isDeleted: false, isCanceled: false },
  //             [Neo4jLabelEnum.WORKFLOWS],
  //             { isDeleted: false, isCanceled: false, realm },
  //             [],
  //             RelationName.PARENT_OF,
  //             { isDeleted: false, isCanceled: false },
  //             1,
  //           );
  //           return workFlow[0].get('children');
  //         }),
  //       );

  //       for (let i = 0; i < inputWorkFlowNodes.length; i++) {
  //         const workflowEntity = new WorkFlow();
  //         workflowEntity.name = inputWorkFlowNodes[i].properties.name;
  //         workflowEntity.default = inputWorkFlowNodes[i].properties.default;
  //         const wfObject = assignDtoPropToEntity(workflowEntity, {
  //           referenceId: inputWorkFlowNodes[i].properties.referenceId,
  //           code: inputWorkFlowNodes[i].properties.code,
  //         });

  //         // const workflowTemp = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
  //         //   item.identity.low,
  //         //   item.labels,
  //         //   {isDeleted:false, isCanceled:false},
  //         //   [Neo4jLabelEnum.TASK_TYPE],
  //         //   {isDeleted:false, isCanceled:false},
  //         //   [],
  //         //   RelationName.DEPENDED_ON,
  //         //   {isDeleted:false, isCanceled:false},
  //         //   1
  //         // );

  //         const workFlowNode = await this.neo4jService.createNode(wfObject, [Neo4jLabelEnum.WORKFLOW]);
  //         await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //           workFlowsNode['identity'].low,
  //           workFlowsNode['labels'],
  //           { isDeleted: false, isCanceled: false },
  //           workFlowNode.identity.low,
  //           workFlowNode.labels,
  //           { isDeleted: false, isCanceled: false },
  //           RelationName.PARENT_OF,
  //           { isDeleted: false, isCanceled: false },
  //           RelationDirection.RIGHT,
  //         );
  //         await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
  //           inputWorkFlowNodes[i].identity.low,
  //           workFlowNode.identity.low,
  //           'PARENT_OF',
  //         );

  //         ///////////////////////////////////////////////////// 27/5/2025////workflow-state extented_ relation ///////////////////////////////////////////////

  //         await this.workSpaceWorkflowModel.update({
  //           where: {
  //             isCanceled: false,
  //             isDeleted: false,
  //             id: inputWorkFlowNodes[i].identity.low,
  //             referenceId: inputWorkFlowNodes[i].properties.referenceId.toNumber(),
  //           },
  //           connect: {
  //             sourceWorkFlow: [
  //               {
  //                 where: {
  //                   node: {
  //                     isCanceled: false,
  //                     isDeleted: false,
  //                     id: workFlowNode?.identity?.low,
  //                     referenceId: workFlowNode?.properties?.referenceId?.toNumber(),
  //                   },
  //                 },
  //                 edge: {
  //                   isCanceled: false,
  //                   isDeleted: false,
  //                 },
  //               },
  //             ],
  //           },
  //         });

  //         const mainStates = await this.workOrderRootModel.find({
  //           where: {
  //             isDeleted: false,
  //             isCanceled: false,
  //             realm,
  //           },
  //           selectionSet: `
  //           {
  //               parentOfWorkFlowsConnection(where: {
  //                   edge: {
  //                     isDeleted: false,
  //                     isCanceled: false
  //                   },
  //                   node: {
  //                     isDeleted: false,
  //                     isCanceled: false,
  //                     realm: "${realm}"
  //                   }
  //                 }) {
  //               edges {
  //                 node {
  //                   parentOfWorkFlowsConnection(where: {
  //                     edge: {
  //                       isCanceled: false,
  //                       isDeleted: false
  //                     },
  //                     node: {
  //                       isCanceled: false,
  //                       isDeleted: false,
  //                       referenceId: ${inputWorkFlowNodes[i].properties.referenceId.toNumber()}
  //                     }
  //                   }) {
  //                     edges {
  //                       node {
  //                         name
  //                         referenceId
  //                         key
  //                         id
  //                         parentOfMainStatesConnection(where: {
  //                             edge: {
  //                               isCanceled: false,
  //                               isDeleted: false
  //                             },
  //                             node: {
  //                               isDeleted: false,
  //                               isCanceled: false
  //                             }
  //                           }) {
  //                           edges {
  //                             node {
  //                               referenceId
  //                               key
  //                               name
  //                               parentOfStatesConnection(where: {
  //                                   edge: {
  //                                     isCanceled: false,
  //                                     isDeleted: false
  //                                   },
  //                                   node: {
  //                                     isCanceled: false,
  //                                     isDeleted: false
  //                                   }
  //                                 }) {
  //                                 edges {
  //                                   node {
  //                                     id
  //                                     key
  //                                     referenceId
  //                                     name
  //                                   }
  //                                 }
  //                               }
  //                             }
  //                           }
  //                         }
  //                       }
  //                     }
  //                   }
  //                 }
  //               }
  //             }
  //           }
  //         `,
  //         });

  //         await Promise.all(
  //           mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfMainStatesConnection?.edges?.map(
  //             async (mainState) => {
  //               mainState?.node?.parentOfStatesConnection?.edges?.map(async (state) => {
  //                 const workflowReferenceId =
  //                   mainStates?.[0]?.parentOfWorkFlowsConnection?.edges?.[0]?.node?.parentOfWorkFlowsConnection
  //                     ?.edges?.[0]?.node?.referenceId;
  //                 await this.workSpaceWorkFlowStateModel.update({
  //                   where: {
  //                     isCanceled: false,
  //                     isDeleted: false,
  //                     referenceId: state?.node?.referenceId,
  //                     mainStatesParentOfConnection_SOME: {
  //                       edge: {
  //                         isCanceled: false,
  //                         isDeleted: false,
  //                       },
  //                       node: {
  //                         isCanceled: false,
  //                         isDeleted: false,
  //                         workFlowsParentOfConnection_SOME: {
  //                           edge: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                           },
  //                           node: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                             workFlowsParentOfConnection_SOME: {
  //                               edge: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                               },
  //                               node: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                                 rootParentOfConnection_SOME: {
  //                                   edge: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                   },
  //                                   node: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                     realm,
  //                                   },
  //                                 },
  //                               },
  //                             },
  //                           },
  //                         },
  //                       },
  //                     },
  //                   },
  //                   connect: {
  //                     sourceWorkState: [
  //                       {
  //                         where: {
  //                           node: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                             referenceId: state?.node?.referenceId,
  //                             mainStatesParentOfConnection_SOME: {
  //                               edge: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                               },
  //                               node: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                                 workFlowsParentOfConnection_SOME: {
  //                                   edge: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                   },
  //                                   node: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                     workFlowsParentOfConnection_SOME: {
  //                                       edge: {
  //                                         isCanceled: false,
  //                                         isDeleted: false,
  //                                       },
  //                                       node: {
  //                                         isCanceled: false,
  //                                         isDeleted: false,
  //                                         workSpacesParentOfConnection_SOME: {
  //                                           edge: {
  //                                             isCanceled: false,
  //                                             isDeleted: false,
  //                                           },
  //                                           node: {
  //                                             isCanceled: false,
  //                                             isDeleted: false,
  //                                             id: workspaceNode['identity'].low,
  //                                           },
  //                                         },
  //                                       },
  //                                     },
  //                                   },
  //                                 },
  //                               },
  //                             },
  //                           },
  //                         },
  //                         edge: {
  //                           isCanceled: false,
  //                           isDeleted: false,
  //                         },
  //                       },
  //                     ],
  //                   },
  //                 });

  //                 await this.workSpaceWorkFlowStateModel.update({
  //                   where: {
  //                     isCanceled: false,
  //                     isDeleted: false,
  //                     isDefault: false,
  //                     referenceId: state?.node?.referenceId,
  //                     mainStatesParentOfConnection_SOME: {
  //                       edge: {
  //                         isCanceled: false,
  //                         isDeleted: false,
  //                       },
  //                       node: {
  //                         isCanceled: false,
  //                         isDeleted: false,
  //                         workFlowsParentOfConnection_SOME: {
  //                           edge: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                           },
  //                           node: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                             workFlowsParentOfConnection_SOME: {
  //                               edge: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                               },
  //                               node: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                                 workSpacesParentOfConnection_SOME: {
  //                                   edge: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                   },
  //                                   node: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                     id: workspaceNode['identity'].low,
  //                                   },
  //                                 },
  //                               },
  //                             },
  //                           },
  //                         },
  //                       },
  //                     },
  //                   },
  //                   connect: {
  //                     nextStateStates: [
  //                       {
  //                         where: {
  //                           node: {
  //                             isCanceled: false,
  //                             isDeleted: false,
  //                             isDefault: true,
  //                             //referenceId: state?.node?.referenceId,
  //                             mainStatesParentOfConnection_SOME: {
  //                               edge: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                               },
  //                               node: {
  //                                 isCanceled: false,
  //                                 isDeleted: false,
  //                                 workFlowsParentOfConnection_SOME: {
  //                                   edge: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                   },
  //                                   node: {
  //                                     isCanceled: false,
  //                                     isDeleted: false,
  //                                     referenceId: workflowReferenceId,
  //                                     workFlowsParentOfConnection_SOME: {
  //                                       edge: {
  //                                         isCanceled: false,
  //                                         isDeleted: false,
  //                                       },
  //                                       node: {
  //                                         isCanceled: false,
  //                                         isDeleted: false,
  //                                         workSpacesParentOfConnection_SOME: {
  //                                           edge: {
  //                                             isCanceled: false,
  //                                             isDeleted: false,
  //                                           },
  //                                           node: {
  //                                             isCanceled: false,
  //                                             isDeleted: false,
  //                                             id: workspaceNode['identity'].low,
  //                                           },
  //                                         },
  //                                       },
  //                                     },
  //                                   },
  //                                 },
  //                               },
  //                             },
  //                           },
  //                         },
  //                         edge: {
  //                           isCanceled: false,
  //                           isDeleted: false,
  //                         },
  //                         overwrite: false,
  //                       },
  //                     ],
  //                   },
  //                 });
  //               });
  //             },
  //           ),
  //         );

  //         /////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //         const type = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
  //           inputWorkFlowNodes[i].identity.low,
  //           inputWorkFlowNodes[i].labels,
  //           { isDeleted: false, isCanceled: false },
  //           [Neo4jLabelEnum.TASK_TYPE],
  //           { isDeleted: false, isCanceled: false },
  //           [],
  //           RelationName.DEPENDED_ON,
  //           { isDeleted: false, isCanceled: false },
  //           1,
  //         );
  //         if (type?.length > 0) {
  //           await Promise.all(
  //             type.map(async (ty) => {
  //               await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //                 workFlowNode.identity.low,
  //                 workFlowNode.labels,
  //                 { isDeleted: false, isCanceled: false },
  //                 ty.get('parent').identity.low,
  //                 ty.get('parent').labels,
  //                 { isDeleted: false, isCanceled: false },
  //                 RelationName.WORKFLOW_TASK_TYPE,
  //                 { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['properties']['id'] },
  //                 RelationDirection.RIGHT,
  //               );
  //             }),
  //           );
  //         }
  //       }

  //       const workSpaceWorkFlowsParent = await this.neo4jService.findChildrensByIdAndFilters(
  //         workspaceNode['properties']['id'],
  //         workspaceNode['properties']['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         [Neo4jLabelEnum.WORKFLOWS],
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.PARENT_OF,
  //         { isDeleted: false, isCanceled: false },
  //         1,
  //       );

  //       let taskTypes = [];
  //       const workSpaceWorkFlows = await this.neo4jService.findChildrensByIdAndFilters(
  //         workSpaceWorkFlowsParent[0].get('children')['identity'].low,
  //         workSpaceWorkFlowsParent[0].get('children')['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         [Neo4jLabelEnum.WORKFLOW],
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.PARENT_OF,
  //         { isDeleted: false, isCanceled: false },
  //         1,
  //       );
  //       if (workSpaceWorkFlows?.length > 0) {
  //         for (let i = 0; i < workSpaceWorkFlows.length; i++) {
  //           const type = await this.neo4jService.findChildrensByIdAndFilters(
  //             workSpaceWorkFlows[i].get('children').identity.low,
  //             workSpaceWorkFlows[i].get('children').labels,
  //             { isDeleted: false, isCanceled: false },
  //             [Neo4jLabelEnum.TASK_TYPE],
  //             { isDeleted: false, isCanceled: false },
  //             RelationName.WORKFLOW_TASK_TYPE,
  //             { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['identity'].low },
  //             1,
  //           );
  //           if (type?.length > 0) {
  //             for (let i = 0; i < type?.length; i++) {
  //               taskTypes.push(type[i].get('children').identity.low);
  //             }
  //           }
  //         }
  //         let taskTypesUnique = Array.from(new Set(taskTypes));

  //         for (let i = 0; i < taskTypesUnique.length; i++) {
  //           await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //             workspaceNode['properties']['id'],
  //             [Neo4jLabelEnum.WORK_SPACE],
  //             { isDeleted: false, isCanceled: false },
  //             taskTypesUnique[i],
  //             [Neo4jLabelEnum.TASK_TYPE],
  //             { isDeleted: false, isCanceled: false },
  //             RelationName.USE,
  //             { isDeleted: false, isCanceled: false },
  //             RelationDirection.RIGHT,
  //           );
  //         }
  //       }
  //     }

  //     // CLASSIFIED_BY and COPIED_FROM relation creation //////////////////////////////
  //     const newCategoriesArr = [];
  //     const relationArr = [];
  //     const _root_idArr = [];
  //     const newTemplates = await this.nodeRelationHandler.getNewCategories(
  //       realm,
  //       createData['nodeType'],
  //       Neo4jLabelEnum.PROJECT_TYPES,
  //     );
  //     const newCategories = await this.nodeRelationHandler.getNewCategories(
  //       realm,
  //       createData['category'],
  //       Neo4jLabelEnum.CLASSIFICATION,
  //     );

  //     newCategoriesArr.push(newTemplates, newCategories);
  //     relationArr.push(RelationName.COPIED_FROM, RelationName.CLASSIFIED_BY);
  //     _root_idArr.push(
  //       { identifier: workspaceNode.identity.low, label: workspaceNode.labels },
  //       { identifier: workspaceNode.identity.low, label: workspaceNode.labels },
  //     );
  //     await this.nodeRelationHandler.manageNodesRelations([], newCategoriesArr, relationArr, _root_idArr);
  //     ////////////////////////////////////////////////////////////////

  //     const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
  //       realm,
  //       isDeleted: false,
  //       isCanceled: false,
  //     });

  //     let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
  //       usersNode[0].get('n').identity.low,
  //       usersNode[0].get('n').labels,
  //       { isDeleted: false, isCanceled: false },
  //       [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
  //       { isDeleted: false, isCanceled: false, referenceId: JSON.parse(header?.user)?.id },
  //       RelationName.PARENT_OF,
  //       { isDeleted: false, isCanceled: false },
  //       1,
  //     );

  //     if (isUserExistsInUsers?.length == 0) {
  //       const newObject = new UserVirtualOgm();

  //       newObject.url = `${process.env.USER_URL}/${JSON.parse(header?.user)?.id}`;

  //       const userData = await this.httpService
  //         .get(`${process.env.USER_URL}/${JSON.parse(header?.user)?.id}`, { authorization })
  //         .then((response) => response)
  //         .catch((err) => {
  //           throw new HttpException(err, 500);
  //         });

  //       userVirtualNode = await this.neo4jService.createNode(
  //         {
  //           ...newObject,
  //           referenceLabel: ['User'],
  //           referenceId: JSON.parse(header?.user)?.id,
  //           name:
  //             userData?.properties?.firstName != '' && userData?.properties?.lastName != ''
  //               ? userData?.properties?.firstName + ' ' + userData?.properties?.lastName
  //               : '-',
  //           userName: userData?.properties?.username,
  //         },
  //         [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
  //       );

  //       // between users and user-virtual
  //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //         usersNode[0].get('n').identity.low,
  //         usersNode[0].get('n').labels,
  //         { isDeleted: false, isCanceled: false },
  //         userVirtualNode.identity.low,
  //         [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.PARENT_OF,
  //         { isDeleted: false, isCanceled: false },
  //       );

  //       // between workspace and user-virtual
  //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //         workspaceNode['identity'].low,
  //         workspaceNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         userVirtualNode['identity'].low,
  //         userVirtualNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.CREATED_BY,
  //         { isDeleted: false, isCanceled: false },
  //       );

  //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //         workspaceNode['identity'].low,
  //         workspaceNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         userVirtualNode['identity'].low,
  //         userVirtualNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.HAS_VIRTUAL_RELATION,
  //         { isDeleted: false, isCanceled: false },
  //       );
  //     } else {
  //       // between workspace and user-virtual
  //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //         workspaceNode['identity'].low,
  //         workspaceNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         isUserExistsInUsers[0].get('children').identity.low,
  //         isUserExistsInUsers[0].get('children').labels,
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.CREATED_BY,
  //         { isDeleted: false, isCanceled: false },
  //       );

  //       await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
  //         workspaceNode['identity'].low,
  //         workspaceNode['labels'],
  //         { isDeleted: false, isCanceled: false },
  //         isUserExistsInUsers[0].get('children').identity.low,
  //         isUserExistsInUsers[0].get('children').labels,
  //         { isDeleted: false, isCanceled: false },
  //         RelationName.HAS_VIRTUAL_RELATION,
  //         { isDeleted: false, isCanceled: false },
  //       );
  //     }

  //     //  export class UserCreateArrayDto {
  //     //    @ApiProperty({
  //     //      isArray: true,
  //     //      type: UserCreateObject,
  //     //    })
  //     //    @IsOptional()
  //     //    @ValidateNested({ each: true })
  //     //    @IsArray({ always: true })
  //     //    @Type(() => UserCreateObject)
  //     //    userIdArray: UserCreateObject[];
  //     //  }

  //     const systemUsers = await this.userVirtualWorkSpaceModel.find({
  //       selectionSet: `{
  //         id
  //         referenceId
  //       }`,
  //       where: {
  //         isCanceled: false,
  //         isDeleted: false,
  //         isSystemUser: true,
  //         parentOfUserConnection: {
  //           edge: { isCanceled: false, isDeleted: false },
  //           node: { realm, isCanceled: false, isDeleted: false },
  //         },
  //       },
  //     });

     


  //     let systemUserIds = [];
  //     let sysUserFromUserService;
  //     if (systemUsers?.length > 0) {
  //       systemUserIds = systemUsers.map((item) => {
  //         return { id: item?.referenceId, isSystemUser: true  };
  //       });
       
  //     }
  //     else {
  //       const url = await this.configService.get('USER_URL')+'/get/system/users';
  //       sysUserFromUserService = await this.httpService
  //         .get(url, {authorization});

  //       if (sysUserFromUserService?.length > 0) {
  //          for (let i in sysUserFromUserService)  {

  //             // const virtualNodeControlAndCreate = await this.userMainModel.update({
  //             //     where: {
  //             //       isCanceled: false,
  //             //       isDeleted: false,
  //             //       realm,
  //             //     },
  //             //     connectOrCreate: {
  //             //       childs: [
  //             //         {
  //             //           where: {
  //             //             node: {
  //             //               referenceId: sysUserFromUserService[i]?.referenceId
  //             //             },
  //             //           },
  //             //           onCreate: {
  //             //             node: {
  //             //               referenceId:  sysUserFromUserService[i]?.referenceId,
  //             //               referenceLabel: ['User'],
  //             //               isSystemUser: true,
  //             //               url: `${process.env.USER_URL}/${sysUserFromUserService[i]?.referenceId}`,
  //             //               urlType: 'GET'

  //             //             },
  //             //             edge: { isDeleted: false, isCanceled: false },
  //             //           },
  //             //         },
  //             //       ],
  //             //     }
  //             //   })
  //             systemUserIds.push({ id: sysUserFromUserService[i]?.referenceId });

  //             }

            
  //         }

  //       }

  //       if (systemUserIds?.length > 0) {
  //          await this.addUserToWorkSpace({ userIdArray: systemUserIds }, workspaceNode['identity'].low, header);
  //    }

  //        await this.kafkaService.producerSendMessage(
  //       'create-workspace-roles-for-service-user',
  //       JSON.stringify({ workspaceId: workspaceNode['identity'].low }),
  //     );
     
  //     return result;
  //     }
  //    catch (error) {
  //     const code = error.response?.code;
  //     if (code >= 1000 && code <= 1999) {
  //     } else if (code >= 5000 && code <= 5999) {
  //       if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
  //       }
  //     } else if (code >= 9500 && code <= 9750) {
  //       if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
  //         throw new HttpException(error, 500);
  //       }
  //       if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
  //         throw new HttpException(error.response.message, error.response.status);
  //       }
  //     } else {
  //       throw new HttpException(error, 500);
  //     }
  //   }
  // }


  async addTaskTemplateToWorkSpace(taskWorkFlows: IdentifierLabelDto, header) {
    try {
      const { realm, authorization } = header;
      const { identifier: workspaceid, items } = taskWorkFlows;
      const workflows = items.map((item) => item?.id);

      const workspaceNode = await this.neo4jService.findByIdAndFilters(
        +workspaceid,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false },
        [],
      );
      workspaceNode.properties.id = workspaceNode.identity.low;

      const workSpaceWorkFlowsNode = await this.neo4jService.findChildrensByIdAndFilters(
        workspaceNode.identity.low,
        workspaceNode.labels,
        { isDeleted: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      const workFlowsNode = workSpaceWorkFlowsNode?.[0]?.get('children');

      if (workflows?.length > 0) {
        const inputWorkFlowNodes = await Promise.all(
          workflows.map(async (item) => {
            const workFlow = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
              +item,
              [Neo4jLabelEnum.WORKFLOW],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.WORKFLOWS],
              { isDeleted: false, isCanceled: false, realm },
              [],
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );
            return workFlow[0].get('children');
          }),
        );

        for (let i = 0; i < inputWorkFlowNodes.length; i++) {
          const workflowEntity = new WorkFlow();
          workflowEntity.name = inputWorkFlowNodes[i].properties.name;
          workflowEntity.default = inputWorkFlowNodes[i].properties.default;

          const workFlowNode = await this.neo4jService.createNode(workflowEntity, [Neo4jLabelEnum.WORKFLOW]);
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            workFlowsNode['identity'].low,
            workFlowsNode['labels'],
            { isDeleted: false, isCanceled: false },
            workFlowNode.identity.low,
            workFlowNode.labels,
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
            RelationDirection.RIGHT,
          );
          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            inputWorkFlowNodes[i].identity.low,
            workFlowNode.identity.low,
            'PARENT_OF',
          );

          const type = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
            inputWorkFlowNodes[i].identity.low,
            inputWorkFlowNodes[i].labels,
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.TASK_TYPE],
            { isDeleted: false, isCanceled: false },
            [],
            RelationName.DEPENDED_ON,
            { isDeleted: false, isCanceled: false },
            1,
          );
          if (type?.length > 0) {
            await Promise.all(
              type.map(async (ty) => {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  workFlowNode.identity.low,
                  workFlowNode.labels,
                  { isDeleted: false, isCanceled: false },
                  ty.get('parent').identity.low,
                  ty.get('parent').labels,
                  { isDeleted: false, isCanceled: false },
                  RelationName.WORKFLOW_TASK_TYPE,
                  { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['properties']['id'] },
                  RelationDirection.RIGHT,
                );
              }),
            );
          }
        }

        const workSpaceWorkFlowsParent = await this.neo4jService.findChildrensByIdAndFilters(
          workspaceNode['properties']['id'],
          workspaceNode['properties']['labels'],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORKFLOWS],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        let taskTypes = [];
        const workSpaceWorkFlows = await this.neo4jService.findChildrensByIdAndFilters(
          workSpaceWorkFlowsParent[0].get('children')['identity'].low,
          workSpaceWorkFlowsParent[0].get('children')['labels'],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORKFLOW],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );
        if (workSpaceWorkFlows?.length > 0) {
          for (let i = 0; i < workSpaceWorkFlows.length; i++) {
            const type = await this.neo4jService.findChildrensByIdAndFilters(
              workSpaceWorkFlows[i].get('children').identity.low,
              workSpaceWorkFlows[i].get('children').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.WORKFLOW_TASK_TYPE,
              { isDeleted: false, isCanceled: false, workSpaceId: workspaceNode['identity'].low },
              1,
            );
            if (type?.length > 0) {
              for (let i = 0; i < type?.length; i++) {
                taskTypes.push(type[i].get('children').identity.low);
              }
            }
          }
          let taskTypesUnique = Array.from(new Set(taskTypes));

          for (let i = 0; i < taskTypesUnique.length; i++) {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              workspaceNode['properties']['id'],
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              taskTypesUnique[i],
              [Neo4jLabelEnum.TASK_TYPE],
              { isDeleted: false, isCanceled: false },
              RelationName.USE,
              { isDeleted: false, isCanceled: false },
              RelationDirection.RIGHT,
            );
          }
        }
      }

      return 'success';
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
          throw new HttpException(error, 500);
        }
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  // async update(id: string, data: UpdateWorkSpaceDto, header) {
   async update(id: string, data: any, header) {
    const { realm, language, authorization } = header;
    // const node = await this.neo4jService.getParentByIdAndFilters(
    //   +id,
    //   [Neo4jLabelEnum.WORK_SPACE],
    //   { isDeleted: false, isCanceled: false, isActive: true },
    //   [Neo4jLabelEnum.WORK_SPACES],
    //   { isDeleted: false, isCanceled: false },
    //   RelationName.PARENT_OF,
    //   { isDeleted: false, isCanceled: false },
    //   1,
    // );

    // if (!node.length) {
    //   throw new HttpException(node_not_found({}), 400);
    // }

    // if (node['_fields'][0].properties.realm !== realm) {
    //   throw new HttpException({ message: 'You dont have permission' }, 403);
    // }
    // ///////////// update classified_by relations for nodeType //////////////////
    // const nodeType = data['nodeType'];
    // delete data['nodeType'];
    // const category = data['category'];
    // delete data['category'];
    // const newTemplates = await this.nodeRelationHandler.getNewCategories(realm, nodeType, Neo4jLabelEnum.PROJECT_TYPES);
    // const newCategories = await this.nodeRelationHandler.getNewCategories(
    //   realm,
    //   category,
    //   Neo4jLabelEnum.CLASSIFICATION,
    // );

    // const oldTemplates = await this.nodeRelationHandler.getOldCategories(
    //   node['_fields'][1].properties.key,
    //   node['_fields'][1].labels,
    //   RelationName.COPIED_FROM,
    // );
    // const oldCategories = await this.nodeRelationHandler.getOldCategories(
    //   node['_fields'][1].properties.key,
    //   node['_fields'][1].labels,
    //   RelationName.CLASSIFIED_BY,
    // );

    // const categoriesArr = [];
    // const newCategoriesArr = [];
    // const relationArr = [];
    // const _root_idArr = [];

    // categoriesArr.push(oldTemplates, oldCategories);
    // newCategoriesArr.push(newTemplates, newCategories);
    // relationArr.push(RelationName.COPIED_FROM, RelationName.CLASSIFIED_BY);
    // _root_idArr.push(
    //   { identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels },
    //   { identifier: node['_fields'][1].identity.low, label: node['_fields'][1].labels },
    // );

    // await this.nodeRelationHandler.manageNodesRelations(categoriesArr, newCategoriesArr, relationArr, _root_idArr);
    // ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    // /////////////// virtual node update ////////   (there is not created by  prop in dto ) /////////////////////////////////
    // // const workSpaceUrl = `${process.env.WORKSPACE_URL}/${node.get('children').identity.low}`;
    // // const finalObjectArray = await avaiableUpdateVirtualPropsGetter(data);
    // // for (let index = 0; index < finalObjectArray.length; index++) {
    // //   const url =
    // //     (await this.configService.get(finalObjectArray[index].url)) + '/' + finalObjectArray[index].referenceId;

    // //   await this.httpService.get(url, { authorization });
    // // }
    // // await this.virtualNodeHandler.updateVirtualNode({identifier: id, label: [Neo4jLabelEnum.WORK_SPACE]}, workSpaceUrl, finalObjectArray);
    // // delete data['createdBy'];
    // ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

    // const updatedNode = await this.neo4jService.updateByIdAndFilter(
    //   +id,
    //   [Neo4jLabelEnum.WORK_SPACE],
    //   { isDeleted: false, isCanceled: false, isActive: true },
    //   [],
    //   data,
    // );
    // if (!updatedNode) {
    //   throw new FacilityStructureNotFountException(id);
    // }




      
     //const workSpaceModel = await this.ogmService.OGM.model("WorkSpace") as WorkSpaceModel;
     const workSpaces = await this.workSpaceModel.find({


      where : {id: +id, isCanceled: false, isDeleted: false},
      selectionSet: `{
        id
        hasMemberUsersConnection(where :{node: {isCanceled: false, isDeleted: false, isSystemUser: true},edge: { isCanceled: false, isDeleted: false}}) 
         {
          edges {
            node {
              id
            }
          } 
        } 
       
      }`,
    });
     const ws = workSpaces[0];


      if (ws?.hasMemberUsersConnection?.edges?.length == 0) {
      const systemUsers = await this.userVirtualWorkSpaceModel.find({
        selectionSet: `{
          id
          referenceId
        }`,
        where: {
          isCanceled: false,
          isDeleted: false,
          isSystemUser: true,
          parentOfUserConnection: {
            edge: { isCanceled: false, isDeleted: false },
            node: { isCanceled: false, isDeleted: false },
          },
        },
      });

      let systemUserIds = [];
      if (systemUsers?.length > 0) {
        systemUserIds = systemUsers.map((item) => {
          return { id: item?.referenceId, isSystemUser: true  };
        });
       
      }
      else {
         const url = await this.configService.get('USER_URL')+`/get/system/users`;
         const systemUsersResponse = await this.httpService
          .get(url, {authorization});
        
        if (systemUsersResponse?.length > 0) { 
          systemUserIds = systemUsersResponse.map((item) => {
            return { id: item?.referenceId, isSystemUser: true };
          })
        } 
      }
      if (systemUserIds?.length > 0) {
         await this.addUserToWorkSpace({ userIdArray: systemUserIds },ws?.id?.toString(), header);
      }
    }
  

    return 'success (systemusers added to  workspace if not exists)';

    // return updatedNode;
  }

  async delete(id: string, header) {
    try {
      const { realm, languge, authorization, userid } = header;
      const node = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
      );
      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!parentNode || parentNode.length == 0) {
        // hata fırlatılacak (??)
      }

      let deletedNode;
      let deletedVirtualNode;
      let deletedCronJobsNode;

      const hasChildrenProject = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_PROJECT,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const hasChildrenFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_FOLDER,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (hasChildrenProject['length'] == 0 && hasChildrenFolder['length'] == 0) {
        //////////// delete classified_by relations in this database  //////////////////////////////////
        const categoriesArr = [];
        const relationArr = [];
        const _root_idArr = [];

        const oldTemplates = await this.nodeRelationHandler.getOldCategories(
          node.properties.key,
          node.labels,
          RelationName.COPIED_FROM,
        );
        const oldCategories = await this.nodeRelationHandler.getOldCategories(
          node.properties.key,
          node.labels,
          RelationName.CLASSIFIED_BY,
        );

        categoriesArr.push(oldTemplates, oldCategories);
        relationArr.push(RelationName.COPIED_FROM, RelationName.CLASSIFIED_BY);
        _root_idArr.push(
          { identifier: node.identity.low, label: node.labels },
          { identifier: node.identity.low, label: node.labels },
        );
        await this.nodeRelationHandler.deleteNodesRelations(categoriesArr, relationArr, _root_idArr);
        //////////////////////////////////////////////////////////////////////////////////////////////////

        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +id,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: true, isCanceled: false, isActive: false },
        );

        const cronJobsNode = await this.neo4jService.findChildrensByIdAndFilters(
          node.identity.low,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: true, isCanceled: false },
          [Neo4jLabelEnum.CRONJOBS],
          { isDeleted: false, isCanceled: false },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (cronJobsNode && cronJobsNode.length > 0) {
          deletedCronJobsNode = await this.neo4jService.updateByIdAndFilter(
            +cronJobsNode[0].get('children').identity.low,
            [Neo4jLabelEnum.CRONJOBS],
            { isDeleted: false, isCanceled: false },
            [],
            { isDeleted: true, isCanceled: false, isActive: false },
          );
        }

        const virtualNode = await this.neo4jService.findChildrensByIdAndFilters(
          node.identity.low,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: true, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL],
          { isDeleted: false, isCanceled: false },
          RelationName.CREATED_BY,
          { isDeleted: false, isCanceled: false },
          1,
        );

        // Virtual user node'ların silinmemesi gerekir  (8-5-2024)

        // if (virtualNode && virtualNode.length > 0) {
        //   deletedVirtualNode = await this.neo4jService.updateByIdAndFilter(
        //     +virtualNode[0].get('children').identity.low,
        //     [Neo4jLabelEnum.VIRTUAL],
        //     { isDeleted: false, isCanceled: false },
        //     [],
        //     { isDeleted: true, isCanceled: false },
        //   );
        // }

        await this.kafkaService.producerSendMessage(
          'deleteVirtualNodeRelations',
          JSON.stringify({ referenceId: node.identity.low }),
        );
      } else {
        throw new HttpException(has_children_error({ id: id }), 400);
      }

      await this.kafkaService.producerSendMessage(
        'delete-workspace-roles-from-service-user',
        JSON.stringify({ workspaceId: +id }),
      );

      return deletedNode;
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomWorkOrderError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }

  async createFolder(createData: CreateFolderDto, header) {
    try {
      const { realm, authorization, language, userid } = header;
      const rootNode = await this.neo4jService.findByIdAndFilters(
        +createData.idLabel.identifier,
        createData.idLabel.label,
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (!rootNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const folder = new Folder();
      const folderObject = assignDtoPropToEntity(folder, createData);
      const rootIdLabel = folderObject['idLabel'];
      delete folderObject['idLabel'];
      delete folderObject['createdBy']; //workorder base objecte olduğu ama burada kullanılmadığı için silindi.
      const folderNode = await this.neo4jService.createNode(folderObject, [Neo4jLabelEnum.FOLDER]);

      const resourcesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Resources',
          isActive: true,
          canDisplay: true,
          key: generateUuid(),
        },
        ['Resources'],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        folderNode['identity'].low,
        folderNode['labels'],
        { isDeleted: false, isCanceled: false },
        resourcesNode['identity'].low,
        resourcesNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // folderNode['properties']['idLabel'] = {identifier:folderNode['identity'].low.toString,label: [Neo4jLabelEnum.FOLDER]};  istenirse
      const result = {
        id: folderNode['identity'].low,
        labels: folderNode['labels'],
        properties: folderNode['properties'],
      };
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +rootIdLabel.identifier,
        rootIdLabel.label,
        { isDeleted: false, isCanceled: false },
        folderNode['identity'].low,
        folderNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      return result;
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
          throw new HttpException(error, 500);
        }
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async updateFolder(id: string, data: UpdateFolderDto, header) {
    try {
      const { realm, language, authorization, userid } = header;
      const node = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      const workSpacesNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (workSpacesNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      delete data['idLabel'];
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        data,
      );
      if (!updatedNode) {
        throw new FacilityStructureNotFountException(id);
      }
      return updatedNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async deleteFolder(id: string, header) {
    try {
      const { realm, language, authorization } = header;
      const node = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [],
      );
      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!parentNode || parentNode.length == 0) {
        throw new HttpException(node_not_found({}), 400);
      }

      let deletedNode;

      const hasChildren = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const hasGroup = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.USING_FOLDER_AS_USER_GROUP,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (hasChildren['length'] == 0 || hasGroup['length'] == 0) {
        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +id,
          [Neo4jLabelEnum.FOLDER],
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: true, isCanceled: false, isActive: false },
        );
      } else {
        throw new HttpException(has_children_error({ id: id }), 400);
      }
      return deletedNode;
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomWorkOrderError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }

  async createProject(createData: CreateProjectDto, header, ws) {
    try {
      const { realm, authorization, language } = header;
      // let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'))

      // let date = moment(moment.tz(createData.startDate, ws).format('DD/MM/YYYY'));
      // let today = moment(moment.tz(moment().toISOString(true), ws).format('DD/MM/YYYY'));

      let date = moment(moment.tz(createData.startDate, 'UTC').format('DD/MM/YYYY'));
      let today = moment(moment.tz(moment(), 'UTC').format('DD/MM/YYYY'));
      const checkDate = date.isBefore(today);

      if (checkDate) {
        throw new HttpException(startdate_must_be_valid_object(), 500);
      }

      const rootNode = await this.neo4jService.findByIdAndFilters(
        +createData.idLabel.identifier,
        createData.idLabel.label,
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (!rootNode) {
        throw new HttpException(wrong_parent_error({}), 400);
      }

      const project = new Project();
      const projectObject = assignDtoPropToEntity(project, createData);
      const rootIdLabel = projectObject['idLabel'];
      projectObject['startDate'] = await this.neo4jService.getLocalDateTime(projectObject['startDate']);
      projectObject['dueDate'] = await this.neo4jService.getLocalDateTime(projectObject['dueDate']);
      delete projectObject['idLabel'];
      delete projectObject['createdBy']; //workorder base objecte olduğu ama burada kullanılmadığı için silindi.
      const projectNode = await this.neo4jService.createNode(projectObject, [Neo4jLabelEnum.PROJECT]);

      const resourcesNode = await this.neo4jService.createNode(
        {
          canDelete: false,
          isDeleted: false,
          isCanceled: false,
          name: 'Resources',
          isActive: true,
          canDisplay: true,
          key: generateUuid(),
        },
        ['Resources'],
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        projectNode['identity'].low,
        projectNode['labels'],
        { isDeleted: false, isCanceled: false },
        resourcesNode['identity'].low,
        resourcesNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      // folderNode['properties']['idLabel'] = {identifier:folderNode['identity'].low.toString,label: [Neo4jLabelEnum.FOLDER]};  istenirse
      const result = {
        id: projectNode['identity'].low,
        labels: projectNode['labels'],
        properties: projectNode['properties'],
      };
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +rootIdLabel.identifier,
        rootIdLabel.label,
        { isDeleted: false, isCanceled: false },
        projectNode['identity'].low,
        projectNode['labels'],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      return result;
    } catch (error) {
      const code = error.response?.code;
      if (code >= 1000 && code <= 1999) {
      } else if (code >= 5000 && code <= 5999) {
        if (error.response?.code == CustomNeo4jError.ADD_CHILDREN_RELATION_BY_ID_ERROR) {
        }
      } else if (code >= 9500 && code <= 9750) {
        if (error.response?.code == CustomWorkOrderError.WRONG_PARENT) {
          throw new HttpException(error, 500);
        }
        if (error.response?.code == CustomWorkOrderError.OTHER_MICROSERVICE_ERROR) {
          throw new HttpException(error.response.message, error.response.status);
        } else if (code == CustomWorkOrderError.START_DATE_MUST_BE_VALID) {
          startdate_must_be_valid();
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async updateProject(id: string, data: UpdateProjectDto, header) {
    try {
      const { realm, language, authorization } = header;
      const node = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!node.length) {
        throw new HttpException(node_not_found({}), 400);
      }

      const workSpacesNode = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, isActive: true },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (workSpacesNode[0]['_fields'][0].properties.realm !== realm) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      delete data['idLabel'];
      const updatedNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        data,
      );
      if (!updatedNode) {
        throw new FacilityStructureNotFountException(id);
      }
      return updatedNode;
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async deleteProject(id: string, header) {
    try {
      const { realm, languge, authorization } = header;
      const node = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false },
        [],
      );
      const parentNode = await this.neo4jService.getParentByIdAndFilters(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, isActive: true },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (!parentNode || parentNode.length == 0) {
        throw new HttpException(node_not_found({}), 400);
      }

      let deletedNode;

      const hasChildren = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const hasGroup = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        RelationName.USING_PROJECT_AS_USER_GROUP,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (hasChildren['length'] == 0 || hasGroup['length'] == 0) {
        deletedNode = await this.neo4jService.updateByIdAndFilter(
          +id,
          [Neo4jLabelEnum.PROJECT],
          { isDeleted: false, isCanceled: false },
          [],
          { isDeleted: true, isCanceled: false, isActive: false },
        );
      } else {
        throw new HttpException(has_children_error({ id: id }), 400);
      }
      return deletedNode;
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomWorkOrderError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }

  /**
   * FindOneByRealm method for workspace
   */
  async findAllByRealm(neo4jQuery: PaginationParams, header) {
    try {
      const { realm, language, authorization } = header;
      const workSpacesNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.WORK_SPACES], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      if (!workSpacesNode.length) {
        throw new FacilityStructureNotFountException(realm);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const workspaceChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        workSpacesNode[0].get('n').identity.low,
        workSpacesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [''],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      const children = await Promise.all(
        workspaceChildren.map(async (item) => {
          item.get('children').properties['id'] = item.get('children').identity.low;
          /////////////////////////////////////////
          const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            ['Virtual', 'User'],
            { isDeleted: false, isCanceled: false },
            RelationName.CREATED_BY,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (createdByNode.length > 0) {
            const url = createdByNode[0].get('children').properties.url;
            const createdBy = await this.httpService.get(url, { authorization });
            if (createdBy && createdBy != '') {
              item.get('children').properties['createdBy'] = createdBy.properties.name;
            }
          }

          const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            ['WorkSpaceType'],
            { isDeleted: false, isCanceled: false, language },
            RelationName.CLASSIFIED_BY,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (categoryNode.length > 0) {
            item.get('children').properties['category'] = categoryNode[0].get('children').properties.name;
            item.get('children').properties['categoryInfo'] = categoryNode[0].get('children').properties.code;
          }

          const nodeTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
            item.get('children').properties['id'],
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            ['ProjectType'],
            { isDeleted: false, isCanceled: false, language },
            RelationName.COPIED_FROM,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (nodeTypeNode.length > 0) {
            item.get('children').properties['nodeType'] = nodeTypeNode[0].get('children').properties.name;
            item.get('children').properties['nodeTypeInfo'] = nodeTypeNode[0].get('children').properties.code;
          }

          /////////////////////////////////////////
          return item.get('children').properties;
        }),
      );
      const totalWorkspaces = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        workSpacesNode[0].get('n').identity.low,
        workSpacesNode[0].get('n').labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );

      workSpacesNode[0].get('n').properties.totalCount = totalWorkspaces[0]['_fields'][0].low;
      workSpacesNode[0].get('n').properties.id = workSpacesNode[0].get('n').identity.low;
      workSpacesNode[0].get('n').properties._type = workSpacesNode[0].get('n').labels;
      const finalResponse = { ...workSpacesNode[0].get('n').properties, children };

      return finalResponse;
    } catch (error) {}
  }

  /**
   * FindOneById method for workspace
   */
  async findOneById(id: string, header) {
    try {
      // const { realm, language, authorization } = header;
      const nodes = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (!nodes) {
        throw new WorkspaceNotFoundException(id);
      }
      const createdByNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        ['Virtual'],
        { isDeleted: false, isCanceled: false },
        RelationName.CREATED_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (createdByNode.length > 0) {
        nodes.properties['createdBy'] = createdByNode[0].get('children').properties.referenceId;
      }

      const categoryNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        ['WorkSpaceType'],
        { isDeleted: false, isCanceled: false },
        RelationName.CLASSIFIED_BY,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (categoryNode.length > 0) {
        nodes.properties['category'] = categoryNode[0].get('children').properties.code;
      }

      const nodeTypeNode = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        ['ProjectType'],
        { isDeleted: false, isCanceled: false },
        RelationName.COPIED_FROM,
        { isDeleted: false, isCanceled: false },
        1,
      );

      if (nodeTypeNode.length > 0) {
        nodes.properties['nodeType'] = nodeTypeNode[0].get('children').properties.code;
      }

      return nodes;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async findChildrenOfWorkSpaceAsTree(id: string, header) {
    try {
      const children = await this.neo4jService.findChildrensByParentIdAndOrChildrenLabelsWithTreeStructure(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        ['Folder', 'Project'],
        { isDeleted: false, isCanceled: false },
      );
      const childrenObject = await this.neo4jService.changeObjectChildOfPropToChildren(children);

      return childrenObject;
    } catch (error) {}
  }

 

  async findOneLevelOfWorkSpaceTree(lazyLoadingDto: LazyLoadingDto, header) {
    try {
      const { realm } = header;
      const { id, labels } = lazyLoadingDto;
      let _id = '';
      let _rootLabels = [];
      if (!id) {
        const mainRoot = await this.neo4jService.findByLabelAndFilters(
          [Neo4jLabelEnum.WORK_SPACES],
          { isDeleted: false, isCanceled: false, realm },
          [],
        );
        if (mainRoot.length == 0) {
          throw new WorkspaceNotFoundException(Neo4jLabelEnum.WORK_SPACES);
        }
        _id = mainRoot[0].get('n').identity.low;
        _rootLabels = mainRoot[0].get('n').labels;
      } else {
        _id = id;
        _rootLabels = labels;
      }
      const tree = await this.lazyLoadingDealer.loadByIdAndOrChildrenLabels(
        _id,
        '',
        _rootLabels,
        { isDeleted: false, isCanceled: false, canDisplay: true, realm },
        ['WorkSpace', 'Folder', 'Project', 'Task'],
        { isDeleted: false, isCanceled: false, canDisplay: true },
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.CRONJOBS, Neo4jLabelEnum.WORKFLOWS],
      );

      return tree;
    } catch (error) {}
  }

  async getPathById(lazyLoadingPathByKeyDto: LazyLoadingPathByIdDto, header: any) {
    try {
      const { id, leafType, nodeLabels } = lazyLoadingPathByKeyDto;

      const { realm } = header;
      let parents = [];
      let parents1 = [];
      let selectedKey;
      const parents1Dummy = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +id,
        nodeLabels,
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: false, isCanceled: false },
        ['Root', 'WorkSpaces'],
        RelationName.PARENT_OF,
        {},
        '',
      );
      if (parents1Dummy.length == 0) {
        parents1.push(
          await this.neo4jService.findByIdAndFilters(+id, nodeLabels, { isDeleted: false, isCanceled: false }),
        );
        selectedKey = parents1[0].properties.key;
        parents = parents1;
      } else {
        parents1 = parents1Dummy;
        selectedKey = parents1[0].get('children').properties.key;
        parents = await parents1.map((item) => item.get('parent')).reverse();
      }

      const tree = await this.lazyLoadingDealer.loadByPathById(
        'WorkSpaces',
        { realm, isDeleted: false, isCanceled: false },
        leafType,
        parents,
        { isDeleted: false, isCanceled: false },
        [''],
        { isDeleted: false, isCanceled: false, canDisplay: true },
        { isDeleted: false, isCanceled: false, canDisplay: true },
        [Neo4jLabelEnum.CRONJOBS, Neo4jLabelEnum.WORKFLOWS],
        [Neo4jLabelEnum.CRONJOBS, Neo4jLabelEnum.WORKFLOWS],
      );
      const selectedPath = {};
      selectedPath[tree['key']] = true;
      parents.forEach((item) => {
        selectedPath[item.properties.key] = true;
      });
      tree['selectedPath'] = selectedPath;
      tree['selectedKey'] = selectedKey;
      return tree;
    } catch (error) {}
  }

  async uploadSingle(header, parent: CreateDocumentDto, file: BufferedFile) {
    try {
      const parent_lbl = parent.label.toString().split(',');

      const { realm, language, authorization } = header;
      let folder_project;
      let folder_project_name_array;
      if (parent.label.includes(Neo4jLabelEnum.WORK_SPACE)) {
        folder_project = await this.neo4jService.findByIdAndFilters(
          +parent.identifier,
          parent_lbl,
          { isDeleted: false, isCanceled: false },
          [],
        );
        folder_project_name_array = folder_project.properties.name.split(' ');
      } else {
        folder_project = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
          +parent.identifier,
          parent_lbl,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [],
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          '',
        );
        folder_project_name_array = folder_project[0].get('parent').properties.name.split(' ');
      }

      let folder_project_name = '';
      folder_project_name_array.forEach((element) => {
        folder_project_name = folder_project_name + element;
      });
      folder_project_name = 'workspace_' + folder_project_name;

      const minioUrl = `${process.env.MINIO_URL}`;

      const formData = new FormData();

      formData.append('realmName', realm.toLowerCase());
      formData.append('folderName', folder_project_name);
      formData.append(file.fieldname, file.buffer, { filename: file.originalname });

      const res = await this.httpService.post(minioUrl, formData, {
        authorization,
        'content-type': 'multipart/form-data;',
      });

      const documentObject = new Document();
      documentObject.url = res?.uploadedFiles?.[0]?.url;
      documentObject.name = parent.name;
      documentObject.tag = parent.tag;
      documentObject.description = parent.description;

      const createdNode = await this.neo4jService.createNode(documentObject, [Neo4jLabelEnum.DOCUMENT]);
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        +parent.identifier,
        parent_lbl,
        { isDeleted: false, isCanceled: false },
        createdNode.identity.low,
        createdNode.labels,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        RelationDirection.RIGHT,
      );

      return createdNode;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async updateDocumentNode(id: number, parent) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    return await this.documentModel.update({
      where: { id },
      update: {
        ...(parent?.name && { name: parent.name }),
        ...(parent?.description && { description: parent.description }),
        ...(parent?.tag && { tag: parent.tag }),
        updatedAt: currentDateTimeAsUTC,
      },
    });
  }

  async deleteFile(id: string, header) {
    try {
      const { realm, languge, authorization } = header;
      const node = await this.neo4jService.findByIdAndFilters(
        +id,
        [Neo4jLabelEnum.DOCUMENT],
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (!node) {
        throw new HttpException(node_not_found({}), 400);
      }
      const deletedNode = await this.neo4jService.updateByIdAndFilter(
        +id,
        [Neo4jLabelEnum.DOCUMENT],
        { isDeleted: false, isCanceled: false },
        [],
        { isDeleted: true, isCanceled: false, isActive: false },
      );

      // const urlToArray = node.properties.url.split('/');

      // let urlPath = '';
      // for (let i = 4; i < urlToArray.length; i++) {
      //   urlPath = urlPath + '/' + urlToArray[i];
      // }
      // const minioUrl = `${process.env.MINIO_URL}/file-upload/removeOne`;
      // const res = await this.httpService.delete(
      //   minioUrl,
      //   { authorization },
      //   { fileName: urlPath, realmName: realm.toLowerCase() },
      // );

      return 'Document successfully deleted';
    } catch (error) {
      const { code, message } = error.response;
      if (code === CustomWorkOrderError.HAS_CHILDREN) {
        throw new HttpException({ message: error.response.message }, 400);
      } else if (code === 5005) {
        AssetNotFoundException(id);
      } else {
        throw new HttpException(message, code);
      }
    }
  }

  async findParentChildren(identifierLabelPaginationDto: IdentifierLabelPaginationDto, header) {
    try {
      const { realm, languge, authorization } = header;
      const { paginationParams: neo4jQuery } = identifierLabelPaginationDto;
      const parentNode = await this.neo4jService.findByIdAndFilters(
        +identifierLabelPaginationDto.identifier,
        identifierLabelPaginationDto.label,
        { isDeleted: false, isCanceled: false },
        [],
      );
      if (!parentNode) {
        throw new FacilityStructureNotFountException(identifierLabelPaginationDto.identifier);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const childrens = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        +identifierLabelPaginationDto.identifier,
        identifierLabelPaginationDto.label,
        { isDeleted: false, isCanceled: false },
        [''],
        identifierLabelPaginationDto.label_target,
        { isDeleted: false, isCanceled: false },
        [''],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      const totalchildren = await this.neo4jService.findChildrensByIdAndFiltersTotalCount(
        +identifierLabelPaginationDto.identifier,
        identifierLabelPaginationDto.label,
        { isDeleted: false, isCanceled: false },
        identifierLabelPaginationDto.label_target,
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        1,
      );
      const children = childrens.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        item.get('children').properties['_type'] = item.get('children').labels;
        console.log(item.get('children').properties);
        return item.get('children').properties;
      });

      parentNode.properties.totalCount = totalchildren[0]['_fields'][0].low;
      parentNode.properties.id = parentNode.identity.low;
      parentNode.properties._type = parentNode.labels;
      const finalResponse = { ...parentNode.properties, children };

      return finalResponse;
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * findChildNodeOfWorkspaceById method for workspace children nodes
   */
  async findChildNodeOfWorkspaceById(identifierLabelDto: IdentifierLabelDto, header) {
    try {
      const { realm, language, authorization } = header;

      // const nodes = await this.neo4jService.findByIdAndFilters(
      //   +identifierLabelDto.identifier,
      //   identifierLabelDto.label,
      //   { isDeleted:false, isCanceled:false },
      //   [],
      // );
      const nodes = await this.neo4jService.getParentByIdAndFilters(
        +identifierLabelDto.identifier,
        identifierLabelDto.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );
      if (nodes.length == 0) {
        throw new WorkspaceNotFoundException(realm + '-' + identifierLabelDto.identifier);
      }

      return nodes[0].get('children');
    } catch (error) {
      throw new HttpException(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  //////////////////////////////////// SEARCH /////////////////////////////////////////////////////////
  async findWithSearchString(header, neo4jQuery, idLabelSearchString) {
    try {
      const { realm } = header;
      let nodeRealm = await this.neo4jService.getParentByIdAndFiltersWithExcludedLabels(
        +idLabelSearchString.identifier,
        idLabelSearchString.label,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORK_SPACES],
        { isDeleted: false, isCanceled: false },
        [],
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      let nodeRealmName = '';
      if (nodeRealm.length == 0) {
        if (!idLabelSearchString.label.includes(Neo4jLabelEnum.WORK_SPACES)) {
          throw new FacilityStructureNotFountException(realm + '-' + idLabelSearchString.identifier);
        } else {
          nodeRealm = await this.neo4jService.findByIdAndFilters(
            +idLabelSearchString.identifier,
            idLabelSearchString.label,
            { isDeleted: false, isCanceled: false },
            [],
          );
          nodeRealmName = nodeRealm['properties'].realm;
        }
      } else {
        nodeRealmName = nodeRealm[0].get('parent').properties.realm;
      }
      if (realm != nodeRealmName) {
        throw new HttpException({ message: 'You dont have permission' }, 403);
      }

      const searchParent = (nodeRealm = await this.neo4jService.findByIdAndFilters(
        +idLabelSearchString.identifier,
        idLabelSearchString.label,
        { isDeleted: false, isCanceled: false },
        [],
      ));

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      let childrenLabel = [];
      if (
        idLabelSearchString.label_target &&
        idLabelSearchString.label_target != null &&
        idLabelSearchString.label_target.length > 0
      ) {
        childrenLabel = idLabelSearchString.label_target;
      }
      const matchedNodes = await this.searchStringRepository.searchByString(
        searchParent.identity.low,
        searchParent.labels,
        { isDeleted: false, isCanceled: false },
        childrenLabel, // aranacacak label
        { isDeleted: false, isCanceled: false },
        [], // aranmayacak label ne ise o yazılabilir
        'PARENT_OF',
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        idLabelSearchString.searchString,
      );
      const children = matchedNodes.map((item) => {
        item.get('children').properties['id'] = item.get('children').identity.low;
        item.get('children').properties['_type'] = item.get('children').labels;
        return item.get('children').properties;
      });
      searchParent.properties.id = searchParent.identity.low;
      searchParent.properties._type = searchParent.labels;
      const finalResponse = { ...searchParent.properties, children };

      return finalResponse;
    } catch (error) {
      console.log(error);
    }
  }
  //////////////////////////////////////////////////////////////////////////////////////////////////////

  async getWorkSpaceGroupsByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const workspaceChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        isWorkSpaceExists.identity.low,
        isWorkSpaceExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.USER_GROUP,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const children = await workspaceChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        const userUrl = this.configService.get('USER_URL');

        const userGroupOfWorkSpace = await this.httpService

          .get(`${userUrl}/workspace/groups/getWorkspaceGroup/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        // const uniqName = userGroupOfWorkSpace.name.split('__workspace_');
        // userGroupOfWorkSpace.name = uniqName[1];
        arr.push(userGroupOfWorkSpace);
      }

      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //* folderda ve project'te de  kullanılacak
  async getWorkSpaceUsersByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;
      // let userId="4adcca86-3981-4016-9421-2baaeacc518f"

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const workspaceChildren = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isWorkSpaceExists.identity.low,
        isWorkSpaceExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
      );
      const workspaceChildrenCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isWorkSpaceExists.identity.low,
        isWorkSpaceExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
        true,
      );

      let totalCount = 0;
      await workspaceChildrenCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const children = await workspaceChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        const usersOfWorkSpace = await this.httpService
          .get(`${process.env.USER_URL}/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        const userRoleData = await this.httpService
          .get(`${process.env.USER_URL}/roles/getRolesOfUser/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        const data = { userIds: [{ id: children[index] }], workSpaceId: id };

        let userCustomRoleData = await this.httpService
          .post(`${await this.configService.get('USER_URL')}/roles/getCustomRolesOfUser`, data, { authorization })
          .then((response) => {
            return response;
          })
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        userCustomRoleData =
          userCustomRoleData.length > 0
            ? userCustomRoleData.map((role) => {
                const { name, displayName, key } = role['_fields'][1].properties;
                return { name, displayName, key };
              })
            : [];

        const userRoles = userRoleData.map((role) => {
          const data = role.name.split('_');
          return { roleName: role.name, id: role.id, name: data[1] };
        });

        const userData = { ...usersOfWorkSpace, roles: userRoles, customRoles: userCustomRoleData };

        arr.push(userData);
      }

      if (totalCount != 0) {
        arr.push({ totalCount });
      }
      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getWorkSpaceUsersByWorkSpaceIdWithSearchString(
    id: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;
      // let userId="4adcca86-3981-4016-9421-2baaeacc518f"
      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userId);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const workspaceChildren =
        await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
          isWorkSpaceExists.identity.low,
          isWorkSpaceExists.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          [''],
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          '',
          neo4jQuery,
          searchString,
        );

      const workspaceChildren2 =
        await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
          isWorkSpaceExists.identity.low,
          isWorkSpaceExists.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          [''],
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          '',
          neo4jQuery,
          searchString,
          true,
        );

      let totalCount = 0;
      await workspaceChildren2.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const children = await workspaceChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        const usersOfWorkSpace = await this.httpService
          .get(`${process.env.USER_URL}/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        const userRoleData = await this.httpService
          .get(`${process.env.USER_URL}/roles/getRolesOfUser/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        const userRoles = userRoleData.map((role) => {
          const data = role.name.split('_');
          return { roleName: role.name, id: role.id, name: data[1] };
        });

        const userDatas = { ...usersOfWorkSpace, roles: userRoles };

        arr.push(userDatas);
      }
      if (totalCount != 0) {
        arr.push({ totalCount });
      }
      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getWorkSpaceUsersByWorkSpaceIdWithoutRoles(id: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;
      // let userId="4adcca86-3981-4016-9421-2baaeacc518f"
      //await this.globalAuthCheck(id,NodeLabels.WorkSpace,RelationNames.WORKSPACE,userId);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const workspaceChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        isWorkSpaceExists.identity.low,
        isWorkSpaceExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.USER,
        { isDeleted: false, isCanceled: false },
        '',
        neo4jQuery,
      );

      const children = await workspaceChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      const arr = [];
      for (let index = 0; index < children.length; index++) {
        const usersOfWorkSpace = await this.httpService
          .get(`${process.env.USER_URL}/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        arr.push(usersOfWorkSpace);
      }

      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //* tamam
  async getFolderUserGroupsByWorkSpaceIdAndFolderId(
    id: string,
    folderId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;
      // let userId="4adcca86-3981-4016-9421-2baaeacc518f2"
      // await this.globalAuthCheck(folderId,NodeLabels.Folder,RelationNames.FOLDER,userId);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isFolderExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +folderId,
        [Neo4jLabelEnum.FOLDER],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      const isWorkSpaceHasFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, key: isFolderExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasFolder) {
        throw new HttpException(folder_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const folderChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        isFolderExists.identity.low,
        isFolderExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.FOLDER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const arr = [];

      const children = await folderChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      for (let index = 0; index < children.length; index++) {
        const userGroupOfWorkSpace = await this.httpService
          .get(`${process.env.USER_URL}/folder/groups/getFolderGroup/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });
        const uniqName = userGroupOfWorkSpace.name.split('__workspace__folder_');
        userGroupOfWorkSpace.name = uniqName[0];
        arr.push(userGroupOfWorkSpace);
      }

      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getProjectUserGroupsByWorkSpaceIdAndProjectId(
    id: string,
    projectId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;
      // let userId="4adcca86-3981-4016-9421-2baaeacc518f2"
      // await this.globalAuthCheck(folderId,NodeLabels.Folder,RelationNames.FOLDER,userId);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isProjectExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +projectId,
        [Neo4jLabelEnum.PROJECT],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      const isWorkSpaceHasProject = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, key: isProjectExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasProject) {
        throw new HttpException(project_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const folderChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPagination(
        isProjectExists.identity.low,
        isProjectExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.PROJECT,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const arr = [];

      const children = await folderChildren.map((child) => {
        return child['_fields'][1].properties.referenceId;
      });

      for (let index = 0; index < children.length; index++) {
        const userGroupOfWorkSpace = await this.httpService
          .get(`${process.env.USER_URL}/project/groups/getProjectGroup/${children[index]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });
        const uniqName = userGroupOfWorkSpace.name.split('__workspace__project_');
        userGroupOfWorkSpace.name = uniqName[0];
        arr.push(userGroupOfWorkSpace);
      }

      return arr;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //* tamam
  async getFolderUsersByWorkSpaceIdAndFolderId(id: string, folderId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isFolderExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +folderId,
        [Neo4jLabelEnum.FOLDER],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      const isWorkSpaceHasFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, key: isFolderExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasFolder) {
        throw new HttpException(folder_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const folderChildren = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isFolderExists.identity.low,
        isFolderExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const folderChildrenCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isFolderExists.identity.low,
        isFolderExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        true,
      );

      let totalCount = 0;
      await folderChildrenCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      let children = [];

      if (folderChildren.length != 0) {
        children = await folderChildren.map((child) => {
          return child['_fields'][1].properties.referenceId;
        });
      }

      const users = [];

      for (let index = 0; index < children.length; index++) {
        const userId = children[index];
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }
      if (totalCount != 0) {
        users.push({ totalCount });
      }

      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
    id: string,
    folderId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isFolderExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +folderId,
        [Neo4jLabelEnum.FOLDER],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      const isWorkSpaceHasFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false, key: isFolderExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasFolder) {
        throw new HttpException(folder_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const folderChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
        isFolderExists.identity.low,
        isFolderExists.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        searchString,
      );

      const folderChildrenForCount =
        await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
          isFolderExists.identity.low,
          isFolderExists.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          [''],
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
          neo4jQuery,
          searchString,
          true,
        );

      let children = [];

      if (folderChildren.length != 0) {
        children = await folderChildren.map((child) => {
          return child['_fields'][1].properties.referenceId;
        });
      }

      let totalCount = 0;
      await folderChildrenForCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const users = [];

      for (let index = 0; index < children.length; index++) {
        const userId = children[index];
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }
      if (totalCount != 0) {
        users.push({ totalCount });
      }

      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getProjectUsersByWorkSpaceIdAndProjectId(id: string, projectId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isProjectExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +projectId,
        [Neo4jLabelEnum.PROJECT],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      const isWorkSpaceHasProject = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, key: isProjectExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasProject) {
        throw new HttpException(project_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const projectChildren = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isProjectExists.identity.low,
        isProjectExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );
      const projectChildrenCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isProjectExists.identity.low,
        isProjectExists.labels,
        { isDeleted: false, isCanceled: false },
        [''],
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        true,
      );

      let totalCount = 0;
      await projectChildrenCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      let children = [];

      if (projectChildren.length != 0) {
        children = await projectChildren.map((child) => {
          return child['_fields'][1].properties.referenceId;
        });
      }

      const users = [];
      for (let index = 0; index < children.length; index++) {
        const userId = children[index];
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }
      if (totalCount != 0) {
        users.push({ totalCount });
      }
      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        }
        // else if(error.response?.code==CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP){
        //   users_not_found_of_user_group("")
        // }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
    id: string,
    projectId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isProjectExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +projectId,
        [Neo4jLabelEnum.PROJECT],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      const isWorkSpaceHasProject = await this.neo4jService.findChildrensByIdAndFilters(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false, key: isProjectExists.properties.key },
        RelationName.PARENT_OF,
        { isDeleted: false, isCanceled: false },
        '',
      );

      if (!isWorkSpaceHasProject) {
        throw new HttpException(project_not_found_in_workspace_object(''), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const projectChildren = await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
        isProjectExists.identity.low,
        isProjectExists.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [''],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        searchString,
      );

      const projectChildrenForCount =
        await this.neo4jService.findChildrensByIdAndFiltersWithPaginationAndSearchStringWithCount(
          isProjectExists.identity.low,
          isProjectExists.labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false },
          [''],
          UsersOfWorkspaceRelationName.MEMBER,
          { isDeleted: false, isCanceled: false },
          1,
          neo4jQuery,
          searchString,
          true,
        );

      let totalCount = 0;
      await projectChildrenForCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      let children = [];

      if (projectChildren.length != 0) {
        children = await projectChildren.map((child) => {
          return child['_fields'][1].properties.referenceId;
        });
      }

      const users = [];
      for (let index = 0; index < children.length; index++) {
        const userId = children[index];
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }

      if (totalCount != 0) {
        users.push({ totalCount });
      }
      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        }
        // else if(error.response?.code==CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP){
        //   users_not_found_of_user_group("")
        // }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getUsersOfAnUserGroupOfWorkSpace(id: string, groupId: string, neo4jQuery: PaginationParams, header) {
    try {
      const { realm, authorization, userid } = header;

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const isGroupExistsThisWorkSpace = await this.neo4jService.findChildrensByIdAndFilters(
        +isWorkSpaceExists.identity.low,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false, referenceId: groupId },
        UsersOfWorkspaceRelationName.USER_GROUP,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!isGroupExistsThisWorkSpace && isGroupExistsThisWorkSpace.length == 0) {
        throw new HttpException(group_not_found_object(), 404);
      }
      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;
      const usersOfGroup = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisWorkSpace[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const usersOfGroupCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisWorkSpace[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        true,
      );

      if (!usersOfGroup && usersOfGroup.length == 0) {
        throw new HttpException(users_not_found_of_user_group_object(''), 404);
      }

      let totalCount = 0;
      await usersOfGroupCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const users = [];
      for (let index = 0; index < usersOfGroup.length; index++) {
        const userId = usersOfGroup[index]['_fields'][1].properties.referenceId;
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }

      // if(totalCount!=0){
      //   users.push({totalCount});

      // }

      users.push({ totalCount });
      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        } else if (error.response?.code == CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP) {
          users_not_found_of_user_group('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getUsersOfAnUserGroupOfFolder(
    id: string,
    folderId: string,
    groupId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isFolderExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +folderId,
        [Neo4jLabelEnum.FOLDER],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isFolderExists.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      }

      const isGroupExistsThisFolder = await this.neo4jService.findChildrensByIdAndFilters(
        +isFolderExists.identity.low,
        [Neo4jLabelEnum.FOLDER],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false, referenceId: groupId },
        UsersOfWorkspaceRelationName.FOLDER,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!isGroupExistsThisFolder && isGroupExistsThisFolder.length == 0) {
        throw new HttpException(group_not_found_object(), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const usersOfGroup = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisFolder[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const usersOfGroupCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisFolder[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        true,
      );

      if (!usersOfGroup && usersOfGroup.length == 0) {
        throw new HttpException(users_not_found_of_user_group_object(''), 404);
      }
      let totalCount = 0;
      await usersOfGroupCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const users = [];
      for (let index = 0; index < usersOfGroup.length; index++) {
        const userId = usersOfGroup[index]['_fields'][1].properties.referenceId;
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }

      if (totalCount != 0) {
        users.push({ totalCount });
      }

      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        } else if (error.response?.code == CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP) {
          users_not_found_of_user_group('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getUsersOfAnUserGroupOfProject(
    id: string,
    projectId: string,
    groupId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    try {
      const { realm, authorization, userid } = header;

      //await this.globalAuthCheck(id,NodeLabels.Folder,RelationNames.FOLDER,userid);

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +id,
        [Neo4jLabelEnum.WORK_SPACE],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      const isProjectExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +projectId,
        [Neo4jLabelEnum.PROJECT],
        {
          isDeleted: false,
          isCanceled: false,
        },
      );

      if (isProjectExists.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      }

      const isGroupExistsThisProject = await this.neo4jService.findChildrensByIdAndFilters(
        +isProjectExists.identity.low,
        [Neo4jLabelEnum.PROJECT],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false, referenceId: groupId },
        UsersOfWorkspaceRelationName.PROJECT,
        { isDeleted: false, isCanceled: false },
        1,
      );
      if (!isGroupExistsThisProject && isGroupExistsThisProject.length == 0) {
        throw new HttpException(group_not_found_object(), 404);
      }

      neo4jQuery.skip = Math.abs(neo4jQuery.page - 1) * neo4jQuery.limit;

      const usersOfGroup = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisProject[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
      );

      const usersOfGroupCount = await this.findChildrensByIdAndFiltersWithPaginationWithCount(
        isGroupExistsThisProject[0]['_fields'][1].identity.low,
        [Neo4jLabelEnum.USER_GROUP],
        { isDeleted: false, isCanceled: false },
        [],
        [Neo4jLabelEnum.USER],
        { isDeleted: false, isCanceled: false },
        [],
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
        neo4jQuery,
        true,
      );

      if (!usersOfGroup && usersOfGroup.length == 0) {
        throw new HttpException(users_not_found_of_user_group_object(''), 404);
      }

      let totalCount = 0;
      await usersOfGroupCount.map((child) => {
        totalCount += child['_fields'][3].low;
      });

      const users = [];
      for (let index = 0; index < usersOfGroup.length; index++) {
        const userId = usersOfGroup[index]['_fields'][1].properties.referenceId;
        const userData = await this.httpService
          .get(`${process.env.USER_URL}/${userId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        users.push(userData);
      }

      if (totalCount != 0) {
        users.push({ totalCount });
      }

      return users;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        } else if (error.response?.code == CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP) {
          users_not_found_of_user_group('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  //NEW
  async addUserToWorkSpace(data: UserCreateArrayDto, workSpaceId: string, header) {
    try {
      const { authorization, realm } = header;
      const arrayOfUser = [];
      const { userIdArray } = data;
      let userVirtualNode;

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }
      // NEW
      const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      for (let index = 0; index < userIdArray.length; index++) {
        let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
          usersNode[0].get('n').identity.low,
          usersNode[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (isUserExistsInUsers.length == 0) {
          const newObject = new UserVirtualOgm();

          newObject.url = `${process.env.USER_URL}/${userIdArray[index].id}`;

          const userData = await this.httpService
            .get(`${process.env.USER_URL}/${userIdArray[index].id}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          userVirtualNode = await this.neo4jService.createNode(
            {
              ...newObject,
              ...(userIdArray[index]?.["isSystemUser"] && { isSystemUser: true }),
              referenceLabel: ['User'],
              referenceId: userIdArray[index].id,
              name:
                userData?.properties?.firstName != '' && userData?.properties?.lastName != ''
                  ? userData?.properties?.firstName + ' ' + userData?.properties?.lastName
                  : '-',
              userName: userData?.properties?.username,
            },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            usersNode[0].get('n').identity.low,
            usersNode[0].get('n').labels,
            { isDeleted: false, isCanceled: false },
            userVirtualNode.identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            RelationName.PARENT_OF,
            { isDeleted: false, isCanceled: false },
          );

          const checkIsDefaultAlreadyExists = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
            UsersOfWorkspaceRelationName.IS_DEFAULT,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (checkIsDefaultAlreadyExists && checkIsDefaultAlreadyExists.length > 0) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              checkIsDefaultAlreadyExists[0]['_fields'][0].identity.low,
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              checkIsDefaultAlreadyExists[0]['_fields'][1].identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              UsersOfWorkspaceRelationName.IS_DEFAULT,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          } else {
            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              isWorkSpaceExists.identity.low,
              isWorkSpaceExists.labels,
              { isDeleted: false, isCanceled: false },
              userVirtualNode.identity.low,
              userVirtualNode.labels,
              { isDeleted: false, isCanceled: false },
              UsersOfWorkspaceRelationName.USER,
              { isDeleted: false, isCanceled: false },
            );

            await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
              isWorkSpaceExists.identity.low,
              isWorkSpaceExists.labels,
              { isDeleted: false, isCanceled: false },
              userVirtualNode.identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              UsersOfWorkspaceRelationName.IS_DEFAULT,
              { isDeleted: false, isCanceled: false },
            );
          }
        } else {
          const checkWorkSpaceUsers = await this.neo4jService.findChildrensByIdAndFilters(
            +workSpaceId,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            {
              referenceId: isUserExistsInUsers[0].get('children').properties.referenceId,
              isDeleted: false,
              isCanceled: false,
              key: isUserExistsInUsers[0].get('children').properties.key,
            },
            UsersOfWorkspaceRelationName.USER,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (checkWorkSpaceUsers && checkWorkSpaceUsers.length > 0) {
            throw new HttpException(user_already_exists_in_this_workspace_object(''), 400);
          }

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            isWorkSpaceExists.identity.low,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            isUserExistsInUsers[0].get('children').identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            UsersOfWorkspaceRelationName.USER,
            { isDeleted: false, isCanceled: false },
          );

          const checkIsDefaultAlreadyExists = await this.neo4jService.findChildrensByLabelsAndFilters(
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            {
              isDeleted: false,
              isCanceled: false,
              referenceId: isUserExistsInUsers[0].get('children').properties?.referenceId,
            },
            UsersOfWorkspaceRelationName.IS_DEFAULT,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (checkIsDefaultAlreadyExists && checkIsDefaultAlreadyExists.length > 0) {
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              checkIsDefaultAlreadyExists[0]['_fields'][0].identity.low,
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              checkIsDefaultAlreadyExists[0]['_fields'][1].identity.low,
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false },
              UsersOfWorkspaceRelationName.IS_DEFAULT,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false },
            );
          }

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            isWorkSpaceExists.identity.low,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            isUserExistsInUsers[0].get('children').identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
            { isDeleted: false, isCanceled: false },
            UsersOfWorkspaceRelationName.IS_DEFAULT,
            { isDeleted: false, isCanceled: false },
          );
        }
        const user = await this.getUserByReferenceId(userIdArray[index].id, header);
        arrayOfUser.push(user);
      }

      return arrayOfUser;
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE) {
          user_already_exists_in_this_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addUsersToWorkSpaceGroup(data: AddUserToWorkSpaceGroupDto, header) {
    try {
      const { authorization } = header;
      const { groupId, userIdArray, workSpaceId } = data;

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

      if (checkWorkSpaceUserGroup.length > 0) {
        for (let index = 0; index < userIdArray.length; index++) {
          const isUserExistsInWorkSpace = await this.neo4jService.findChildrensByIdAndFilters(
            +workSpaceId,
            [Neo4jLabelEnum.WORK_SPACE],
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
                { referenceId: groupId, key: checkWorkSpaceUserGroup[0]['_fields'][1].properties.key },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                {
                  referenceId: isUserExistsInWorkSpace[0].get('children').properties.referenceId,
                  key: isUserExistsInWorkSpace[0].get('children').properties.key,
                },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
              );
            } else {
              throw new HttpException(user_already_exists_in_this_workspace_group_object(''), 400);
            }
          }
        }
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

  async addUserGroupToWorkSpace(data: AddUserGroupToWorkSpaceDto, header) {
    try {
      const { authorization } = header;
      const { groupId, workSpaceId } = data;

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
        const newObject = new UserGroupVirtualOgm();
        newObject.url = `${process.env.USER_URL}/workspace/groups/getWorkspaceGroup/${groupId}`;

        const groupData = await this.httpService
          .get(`${process.env.USER_URL}/workspace/groups/getWorkspaceGroup/${groupId}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        console.log(groupData);
        const userGroupVirtualNode = await this.neo4jService.createNode(
          { ...newObject, referenceLabel: ['UserGroup'], referenceId: groupId },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
        );
        console.log(userGroupVirtualNode);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          isWorkSpaceExists.identity.low,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          userGroupVirtualNode.identity.low,
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false },
          UsersOfWorkspaceRelationName.USER_GROUP,
          { isDeleted: false, isCanceled: false },
        );
      } else {
        throw new HttpException(group_already_exists_in_this_workspace_object(''), 400);
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_ALREADY_EXISTS_IN_WORKSPACE) {
          group_already_exists_in_this_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }
  async addUsersToFolder(data: AddUserToFolderDto, header) {
    try {
      const { authorization, realm } = header;
      const { folderId, workSpaceId, userIdArray } = data;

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

      if (folder.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      } else {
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

        if (!isFolderExists) {
          throw new HttpException(folder_not_found_in_workspace_object(''), 404);
        } else {
          const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
            realm,
            isDeleted: false,
            isCanceled: false,
          });

          for (let index = 0; index < userIdArray.length; index++) {
            let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
              usersNode[0].get('n').identity.low,
              usersNode[0].get('n').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );

            if (isUserExistsInUsers.length == 0) {
              throw new HttpException('user ekli değil', 404);
            } else {
              const userExists = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                +folderId,
                [Neo4jLabelEnum.FOLDER],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                {
                  isDeleted: false,
                  isCanceled: false,
                  referenceId: isUserExistsInUsers[0]['_fields'][1].properties?.referenceId,
                },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
                isUserExistsInUsers[0]['_fields'][1].identity?.low,
              );

              if (userExists.length > 0) {
                throw new HttpException(user_already_exists_in_this_folder_object(''), 400);
              } else {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  folder.identity.low,
                  [Neo4jLabelEnum.FOLDER],
                  { isDeleted: false, isCanceled: false },
                  isUserExistsInUsers[0]['_fields'][1].identity.low,
                  isUserExistsInUsers[0]['_fields'][1].labels,
                  { isDeleted: false, isCanceled: false },
                  UsersOfWorkspaceRelationName.MEMBER,
                  { isDeleted: false, isCanceled: false },
                );
              }
            }
          }
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER) {
          user_already_exists_in_this_folder('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        }
      }
      throw new HttpException(error, 500);
    }
  }

  async addUsersToFolderGroup(data: AddUsersToFolderGroupDto, header) {
    try {
      const { authorization } = header;
      const { groupId, folderId, workSpaceId, userIdArray } = data;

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

      if (folder.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      } else {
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
        if (!isFolderExists) {
          throw new HttpException(folder_not_found_in_workspace_object(''), 404);
        }

        const checkFolderUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
          +folderId,
          [Neo4jLabelEnum.FOLDER],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          UsersOfWorkspaceRelationName.FOLDER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (checkFolderUserGroup.length > 0) {
          for (let index = 0; index < userIdArray.length; index++) {
            const isUserExistsInFolder = await this.neo4jService.findChildrensByIdAndFilters(
              +folderId,
              [Neo4jLabelEnum.FOLDER],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              1,
            );

            if (isUserExistsInFolder.length == 0) {
              throw new HttpException(user_not_found_in_folder_object(''), 400);
            } else {
              const isUserExistsInFolderGroup = await this.neo4jService.findChildrensByLabelsAndFilters(
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false, referenceId: groupId },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false, key: isUserExistsInFolder[0].get('children').properties.key },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
              );

              if (isUserExistsInFolderGroup.length == 0) {
                await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
                  [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
                  { referenceId: groupId, key: checkFolderUserGroup[0]['_fields'][1].properties.key },
                  [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                  { key: isUserExistsInFolder[0].get('children').properties.key },
                  UsersOfWorkspaceRelationName.MEMBER,
                  { isDeleted: false, isCanceled: false },
                );
              } else {
                throw new HttpException(user_already_exists_in_this_folder_group_object(''), 400);
              }
            }
          }
        } else {
          throw new HttpException(group_not_found_object(), 404);
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER_GROUP) {
          user_already_exists_in_this_folder_group('');
        } else if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_FOLDER) {
          user_not_found_in_folder('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addUserGroupToFolder(data: AddUserGroupToFolderDto, header) {
    try {
      const { authorization } = header;
      const { group_Id, folderId, workSpaceId } = data;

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

      if (folder.length == 0) {
        throw new HttpException(folder_not_found_object(''), 404);
      } else {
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

        const userGroupExists = await this.neo4jService.findChildrensByIdAndFilters(
          +folderId,
          [Neo4jLabelEnum.FOLDER],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: group_Id },
          UsersOfWorkspaceRelationName.FOLDER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (!isFolderExists) {
          throw new HttpException(folder_not_found_in_workspace_object(''), 404);
        } else if (userGroupExists.length > 0) {
          throw new HttpException(group_already_exists_in_this_folder_object(''), 400);
        } else {
          const newObject = new UserGroupVirtualOgm();
          newObject.url = `${process.env.USER_URL}/folder/groups/getFolderGroup/${group_Id}`;

          const groupData = await this.httpService
            .get(`${process.env.USER_URL}/folder/groups/getFolderGroup/${group_Id}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          const userGroupVirtualNode = await this.neo4jService.createNode(
            { ...newObject, referenceLabel: ['UserGroup'], referenceId: group_Id, name: groupData.name },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            folder.identity.low,
            [Neo4jLabelEnum.FOLDER],
            { isDeleted: false, isCanceled: false },
            userGroupVirtualNode.identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            UsersOfWorkspaceRelationName.FOLDER,
            { isDeleted: false, isCanceled: false },
          );
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_ALREADY_EXISTS_IN_FOLDER) {
          group_already_exists_in_this_folder('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE) {
          folder_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.FOLDER_NOT_FOUND) {
          folder_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addUsersToProject(data: AddUserToProjectDto, header) {
    try {
      const { authorization, realm } = header;
      const { projectId, workSpaceId, userIdArray } = data;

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

      if (project.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      } else {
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

        if (!isProjectExists) {
          throw new HttpException(project_not_found_in_workspace_object(''), 404);
        } else {
          const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
            realm,
            isDeleted: false,
            isCanceled: false,
          });

          for (let index = 0; index < userIdArray.length; index++) {
            let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
              usersNode[0].get('n').identity.low,
              usersNode[0].get('n').labels,
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
              RelationName.PARENT_OF,
              { isDeleted: false, isCanceled: false },
              1,
            );

            if (isUserExistsInUsers.length == 0) {
              throw new HttpException('user ekli değil', 404);
            } else {
              const userExists = await this.neo4jService.findChildrensByIdAndByChildrenIdAndFilters(
                +projectId,
                [Neo4jLabelEnum.PROJECT],
                { isDeleted: false, isCanceled: false },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                {
                  isDeleted: false,
                  isCanceled: false,
                  referenceId: isUserExistsInUsers[0]['_fields'][1].properties?.referenceId,
                },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
                isUserExistsInUsers[0]['_fields'][1].identity?.low,
              );

              if (userExists.length > 0) {
                throw new HttpException(user_already_exists_in_this_project_object(''), 404);
              } else {
                await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                  project.identity.low,
                  [Neo4jLabelEnum.PROJECT],
                  { isDeleted: false, isCanceled: false },
                  isUserExistsInUsers[0]['_fields'][1].identity.low,
                  isUserExistsInUsers[0]['_fields'][1].labels,
                  { isDeleted: false, isCanceled: false },
                  UsersOfWorkspaceRelationName.MEMBER,
                  { isDeleted: false, isCanceled: false },
                );
              }
            }
          }
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT) {
          user_already_exists_in_this_project('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addUsersToProjectGroup(data: AddUsersToProjectGroupDto, header) {
    try {
      const { authorization } = header;
      const { groupId, projectId, workSpaceId, userIdArray } = data;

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

      if (project.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      } else {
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
        if (!isProjectExists) {
          throw new HttpException(project_not_found_in_workspace_object(''), 404);
        }

        const checkProjectUserGroup = await this.neo4jService.findChildrensByIdAndFilters(
          +projectId,
          [Neo4jLabelEnum.PROJECT],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          UsersOfWorkspaceRelationName.PROJECT,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (checkProjectUserGroup.length > 0) {
          for (let index = 0; index < userIdArray.length; index++) {
            const isUserExistsInProject = await this.neo4jService.findChildrensByIdAndFilters(
              +projectId,
              [Neo4jLabelEnum.PROJECT],
              { isDeleted: false, isCanceled: false },
              [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
              { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
              UsersOfWorkspaceRelationName.MEMBER,
              { isDeleted: false, isCanceled: false },
              1,
            );

            if (isUserExistsInProject.length == 0) {
              throw new HttpException(user_not_found_in_project_object(''), 400);
            } else {
              const isUserExistsInProjectGroup = await this.neo4jService.findChildrensByLabelsAndFilters(
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
                { isDeleted: false, isCanceled: false, referenceId: groupId },
                [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                { isDeleted: false, isCanceled: false, key: isUserExistsInProject[0].get('children').properties.key },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
              );

              if (isUserExistsInProjectGroup.length == 0) {
                await this.neo4jService.addRelationByLabelsAndFiltersAndRelationName(
                  [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
                  { referenceId: groupId, key: checkProjectUserGroup[0]['_fields'][1].properties.key },
                  [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
                  { key: isUserExistsInProject[0].get('children').properties.key },
                  UsersOfWorkspaceRelationName.MEMBER,
                  { isDeleted: false, isCanceled: false },
                );
              } else {
                throw new HttpException(user_already_exists_in_this_project_group_object(''), 400);
              }
            }
          }
        } else {
          throw new HttpException(group_not_found_object(), 404);
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT_GROUP) {
          user_already_exists_in_this_project_group('');
        } else if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_PROJECT) {
          user_not_found_in_project('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async addUserGroupToProject(data: AddUserGroupToProjectDto, header) {
    try {
      const { authorization } = header;
      const { groupId, projectId, workSpaceId } = data;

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

      if (project.length == 0) {
        throw new HttpException(project_not_found_object(''), 404);
      } else {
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

        const userGroupExists = await this.neo4jService.findChildrensByIdAndFilters(
          +projectId,
          [Neo4jLabelEnum.PROJECT],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          { isDeleted: false, isCanceled: false, referenceId: groupId },
          UsersOfWorkspaceRelationName.PROJECT,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (!isProjectExists) {
          throw new HttpException(project_not_found_in_workspace_object(''), 404);
        } else if (userGroupExists.length > 0) {
          throw new HttpException(group_already_exists_in_this_project_object(''), 404);
        } else {
          const newObject = new UserGroupVirtualOgm();
          newObject.url = `${process.env.USER_URL}/project/groups/getProjectGroup/${groupId}`;

          const groupData = await this.httpService
            .get(`${process.env.USER_URL}/project/groups/getProjectGroup/${groupId}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          const userGroupVirtualNode = await this.neo4jService.createNode(
            { ...newObject, referenceLabel: ['UserGroup'], referenceId: groupId, name: groupData.name },
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            project.identity.low,
            [Neo4jLabelEnum.PROJECT],
            { isDeleted: false, isCanceled: false },
            userGroupVirtualNode.identity.low,
            [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER_GROUP],
            { isDeleted: false, isCanceled: false },
            UsersOfWorkspaceRelationName.PROJECT,
            { isDeleted: false, isCanceled: false },
          );
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_ALREADY_EXISTS_IN_PROJECT) {
          group_already_exists_in_this_project('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE) {
          project_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.PROJECT_NOT_FOUND) {
          project_not_found('');
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async getUserByReferenceId(referenceId: string, header) {
    try {
      const { authorization } = header;
      const userGroupOfWorkSpace = await this.httpService
        .get(`${process.env.USER_URL}/${referenceId}`, { authorization })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      const userRoleData = await this.httpService
        .get(`${process.env.USER_URL}/roles/getRolesOfUser/${referenceId}`, { authorization })
        .then((response) => response)
        .catch((err) => {
          throw new HttpException(err, 500);
        });

      const userRoles = userRoleData.map((role) => {
        const data = role.name.split('_');
        return { roleName: role.name, id: role.id, name: data[1] };
      });

      const userData = { ...userGroupOfWorkSpace, roles: userRoles };
      return userData;
    } catch (error) {
      throw new HttpException(error, 400);
    }
  }
  async globalAuthCheck(
    parentNodeId: string,
    parentNodeLabel: NodeLabels,
    parentRelationName: RelationNames,
    userId: string,
    userLabel = 'WorkSpace',
  ) {
    try {
      const checkIsNodeExist = await this.neo4jService.findByIdAndFilters(+parentNodeId, [parentNodeLabel], {
        isDeleted: false,
        isCanceled: false,
      });

      if (!checkIsNodeExist) {
        throw new HttpException('node bulunamadı', 404);
      }

      const isUserExists = await this.neo4jService.findChildrensByIdAndFilters(
        +checkIsNodeExist.identity.low,
        [parentNodeLabel],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { isDeleted: false, isCanceled: false, referenceId: userId },
        UsersOfWorkspaceRelationName.MEMBER,
        { isDeleted: false, isCanceled: false },
        1,
      );

      const isUserExistsInGroupCypher = `MATCH (n:${parentNodeLabel} {isDeleted:false, isCanceled:false}) where id(n)=${parentNodeId} \
      MATCH (n)-[:${parentRelationName}]->(g:Virtual:UserGroup:WorkSpace {isDeleted:false, isCanceled:false}) \
      MATCH (g)-[:${UsersOfWorkspaceRelationName.MEMBER} {isDeleted:false, isCanceled:false}]->(u:Virtual:User:WorkSpace {referenceId:"${userId}",isDeleted:false, isCanceled:false })\
      return n,g,u;`;

      const isUserExistsInGroup = await this.neo4jService.read(isUserExistsInGroupCypher);

      if (isUserExists.length == 0 && isUserExistsInGroup['records'].length == 0) {
        throw new HttpException('Bu kullanıcının yetkisi bulunmamakta', 403);
      }
    } catch (error) {
      throw new HttpException(error.message, error);
    }
  }

  async findChildrensByIdAndFiltersWithPaginationWithCount(
    root_id: number,
    root_labels: string[] = [''],
    root_filters: object = {},
    root_exculuded_labels: string[] = [''],
    children_labels: Array<string> = [],
    children_filters: object = {},
    children_exculuded_labels: string[] = [''],
    relation_name: string,
    relation_filters: object = {},
    relation_depth: number | '',
    queryObject: queryObjectType,
    isCount = false,
    databaseOrTransaction?: string,
  ) {
    try {
      if (!relation_name) {
        throw new HttpException('required_fields_must_entered', 404);
      }
      const rootLabelsWithoutEmptyString = filterArrayForEmptyString(root_labels);
      const childrenLabelsWithoutEmptyString = filterArrayForEmptyString(children_labels);
      const rootExcludedLabelsWithoutEmptyString = filterArrayForEmptyString(root_exculuded_labels);
      const childrenExcludedLabelsLabelsWithoutEmptyString = filterArrayForEmptyString(children_exculuded_labels);
      let parameters = { root_id, ...queryObject };
      parameters.skip = this.neo4jService.int(+queryObject.skip) as unknown as number;
      parameters.limit = this.neo4jService.int(+queryObject.limit) as unknown as number;

      let cypher;
      let response;

      cypher =
        `MATCH p=(n` +
        dynamicLabelAdder(rootLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdder(root_filters) +
        `-[r:${relation_name}*1..${relation_depth}` +
        dynamicFilterPropertiesAdderAndAddParameterKey(relation_filters, FilterPropertiesType.RELATION, '2') +
        ` ]->(m` +
        dynamicLabelAdder(childrenLabelsWithoutEmptyString) +
        dynamicFilterPropertiesAdderAndAddParameterKey(children_filters, FilterPropertiesType.NODE, '3') +
        `  WHERE  id(n) = $root_id `;
      if (rootExcludedLabelsWithoutEmptyString && rootExcludedLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('n', rootExcludedLabelsWithoutEmptyString);
      }
      if (childrenExcludedLabelsLabelsWithoutEmptyString && childrenExcludedLabelsLabelsWithoutEmptyString.length > 0) {
        cypher = cypher + ' and ' + dynamicNotLabelAdder('m', childrenExcludedLabelsLabelsWithoutEmptyString);
      }
      cypher = cypher + ` RETURN n as parent,m as children, r as relation ,  Count(m) as totalCount `;

      if (isCount) {
        cypher;
      } else {
        if (queryObject.orderByColumn && queryObject.orderByColumn.length >= 1) {
          cypher =
            cypher +
            dynamicOrderByColumnAdder('m', queryObject.orderByColumn) +
            ` ${queryObject.orderBy} SKIP $skip LIMIT $limit  `;
        } else {
          cypher = cypher + ` SKIP $skip LIMIT $limit `;
        }
      }

      relation_filters = changeObjectKeyName(relation_filters, '2');
      children_filters = changeObjectKeyName(children_filters, '3');
      parameters = {
        ...parameters,
        ...children_filters,
        ...relation_filters,
        ...root_filters,
      };
      // eslint-disable-next-line prefer-const
      response = await this.neo4jService.read(cypher, parameters, databaseOrTransaction);
      return response['records'];
    } catch (error) {
      if (error.response?.code) {
        throw new HttpException({ message: error.response?.message, code: error.response?.code }, error.status);
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async deleteUserFromWorkspace(userIdArray: { id: string }[], workSpaceId: string, header) {
    let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
    let name;

    try {
      const { authorization, realm } = header;

      if (userIdArray.length == 0 || !workSpaceId) {
        throw new HttpException('id or userId is not found', 400);
      }

      const isWorkSpaceExists = await this.neo4jService.findByIdAndFiltersWithoutError(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
      );

      if (isWorkSpaceExists.length == 0) {
        throw new HttpException(workspace_not_found_object(''), 404);
      }

      const usersNode = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USERS], {
        realm,
        isDeleted: false,
        isCanceled: false,
      });

      for (let index = 0; index < userIdArray.length; index++) {
        let isUserExistsInUsers = await this.neo4jService.findChildrensByIdAndFilters(
          usersNode[0].get('n').identity.low,
          usersNode[0].get('n').labels,
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          { isDeleted: false, isCanceled: false, referenceId: userIdArray[index].id },
          RelationName.PARENT_OF,
          { isDeleted: false, isCanceled: false },
          1,
        );

        name = isUserExistsInUsers[0]['_fields'][1].properties?.name ?? '';

        const hasChild = await this.neo4jService.findChildrensByIdAndFilters(
          +workSpaceId,
          [Neo4jLabelEnum.WORK_SPACE],
          { isDeleted: false, isCanceled: false },
          [Neo4jLabelEnum.VIRTUAL, Neo4jLabelEnum.USER],
          {
            referenceId: isUserExistsInUsers[0]['_fields'][1].properties.referenceId,
            isDeleted: false,
            isCanceled: false,
          },
          UsersOfWorkspaceRelationName.USER,
          { isDeleted: false, isCanceled: false },
          1,
        );

        if (hasChild.length == 0) {
          throw new HttpException(user_not_found_in_workspace_object(''), 404);
        } else {
          // check is user member of group.
          const groupsOfWorkSpace = await this.neo4jService.findChildrensByIdAndFilters(
            +workSpaceId,
            [Neo4jLabelEnum.WORK_SPACE],
            { isDeleted: false, isCanceled: false },
            [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
            { isDeleted: false },
            RelationName.USING_WORKSPACE_AS_USER_GROUP,
            { isDeleted: false, isCanceled: false },
            1,
          );

          if (groupsOfWorkSpace.length > 0) {
            const groups = groupsOfWorkSpace.map((node) => node.get('children'));

            for (const group of groups) {
              const hasRelationWithGroup = await this.neo4jService.findChildrensByIdAndFilters(
                group.identity.low,
                [Neo4jLabelEnum.USER_GROUP, Neo4jLabelEnum.VIRTUAL],
                { isDeleted: false, isCanceled: false },
                isUserExistsInUsers[0]['_fields'][1].labels,
                {
                  referenceId: isUserExistsInUsers[0]['_fields'][1].properties.referenceId,
                  isDeleted: false,
                  isCanceled: false,
                },
                UsersOfWorkspaceRelationName.MEMBER,
                { isDeleted: false, isCanceled: false },
                1,
              );

              if (hasRelationWithGroup.length > 0) {
                throw new HttpException(user_has_relation_object(''), 400);
              } else {
                // deleting the relation
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +workSpaceId,
                  [Neo4jLabelEnum.WORK_SPACE],
                  { isDeleted: false, isCanceled: false },
                  isUserExistsInUsers[0]['_fields'][1].identity.low,
                  isUserExistsInUsers[0]['_fields'][1].labels,
                  { isDeleted: false, isCanceled: false },
                  UsersOfWorkspaceRelationName.USER,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
                );

                // deleting the default workSpace
                await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                  +workSpaceId,
                  [Neo4jLabelEnum.WORK_SPACE],
                  { isDeleted: false, isCanceled: false },
                  isUserExistsInUsers[0]['_fields'][1].identity.low,
                  isUserExistsInUsers[0]['_fields'][1].labels,
                  {},
                  UsersOfWorkspaceRelationName.IS_DEFAULT,
                  { isDeleted: false, isCanceled: false },
                  { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
                );
              }
            }
          } else {
            // deleting the relation
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +workSpaceId,
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              isUserExistsInUsers[0]['_fields'][1].identity.low,
              isUserExistsInUsers[0]['_fields'][1].labels,
              { isDeleted: false, isCanceled: false },
              UsersOfWorkspaceRelationName.USER,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );

            // deleting the default workSpace
            await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
              +workSpaceId,
              [Neo4jLabelEnum.WORK_SPACE],
              { isDeleted: false, isCanceled: false },
              isUserExistsInUsers[0]['_fields'][1].identity.low,
              isUserExistsInUsers[0]['_fields'][1].labels,
              {},
              UsersOfWorkspaceRelationName.IS_DEFAULT,
              { isDeleted: false, isCanceled: false },
              { isDeleted: true, isCanceled: false, updatedAt: currentDateTimeAsUTC },
            );
          }
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_NOT_FOUND_IN_WORKSPACE) {
          user_not_found_in_workspace('');
        } else if (error.response?.code == CustomUserError.USER_HAS_RELATION) {
          user_has_relation(name);
        }
      } else {
        throw new HttpException(error, 500);
      }
    }
  }

  async deleteUsersFromWorkSpaceGroup(groupId: string, userIdArray: string, workSpaceId: string, header) {
    try {
      // const { groupId, userIdArray, workSpaceId } = message;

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
          const user = await this.neo4jService.findChildrensByLabelsAndFilters(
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
              { isDeleted: true, isCanceled: false },
            );
          } else {
            throw new HttpException(users_not_found_of_user_group_object(''), 400);
          }
        }
      }
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP) {
          users_not_found_of_user_group('');
        }
      } else {
        throw new RpcException(error);
      }
    }
  }

  async deleteWorkSpaceGroup(groupId: string, workSpaceId: string, header) {
    try {
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      const { authorization, realm } = header;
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
        // const createdByKafkaObject = {
        //   groupId, authorization, userId: header.userid, realm
        // };

        // await this.kafkaService.producerSendMessage(
        //   'deleteWorkSpaceGroup',
        //   JSON.stringify(createdByKafkaObject),
        // );
      }
      return { message: 'success' };
    } catch (error) {
      if (error.response?.code) {
        if (error.response?.code == CustomUserError.GROUP_NOT_FOUND) {
          group_not_found();
        } else if (error.response?.code == CustomUserError.WORKSPACE_NOT_FOUND) {
          workspace_not_found('');
        } else if (error.response?.code == CustomUserError.USER_GROUP_HAS_RELATION) {
          user_group_has_relation('');
        } else {
          throw new RpcException(error);
        }
      } else {
        throw new RpcException(error);
      }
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

  async getWorkSpaceWorkflows(workSpaceId: string, header) {
    try {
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

      const workflowsRecord = await this.neo4jService.findChildrensByIdAndFilters(
        +workSpaceId,
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOWS],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        '',
      );
      const workflowsNodes = workflowsRecord[0].get('children');

      const workflowRecords = await this.neo4jService.findChildrensByIdAndFilters(
        workflowsNodes.identity,
        workflowsNodes.labels,
        { isDeleted: false, isCanceled: false },
        [Neo4jLabelEnum.WORKFLOW],
        { isDeleted: false, isCanceled: false },
        RelationName.PARENT_OF,
        {},
        '',
      );
      return workflowRecords.map((rec) => rec.get('children'));
    } catch (error) {
      throw error;
    }
  }

  async getVirtualUser({ referenceId }) {
    try {
      return await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL], {
        refereceLabel: [Neo4jLabelEnum.USER],
        isDeleted: false,
        isCanceled: false,
        referenceId,
      });
    } catch (e) {
      throw e;
    }
  }

  async getWorkSpacesOfUser({ user: { userNodeId, userReferenceId } }) {
    try {
      const workSpacesRecords = await this.neo4jService.findChildrensByIdAndFilters(
        userNodeId,
        [Neo4jLabelEnum.USER, Neo4jLabelEnum.VIRTUAL],
        { refereceLabel: [Neo4jLabelEnum.USER], isDeleted: false, isCanceled: false, referenceId: userReferenceId },
        [Neo4jLabelEnum.WORK_SPACE],
        { isDeleted: false, isCanceled: false },
        RelationName.HAS_MEMBER,
        { isDeleted: false, isCanceled: false },
        '',
        true,
      );

      return workSpacesRecords.map((node) => node.get('parent'));
    } catch (e) {
      throw e;
    }
  }

  /////////////////   OGM  /////////////////////////////
  async getWorkSpace(header, workSpaceId, userId?: string) {
    try {
      let { realm, language } = header;

      const userCondition = {isCanceled:false, isDeleted:false} ;
      if (userId) {
        userCondition["referenceId"] = userId;
      }

      const workSpaceNode = await this.workSpaceModel.find({
        selectionSet: `{
              
                  id
                  name
                  key
                  timezone
                  hasMemberUsersConnection(where: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false
                        }
                      }) {
                    edges {
                      node {
                        referenceId
                        isSystemUser
                        userName
                      }
                    }
                  }
                  usingWorkspaceAsUserGroupUserGroupsConnection(where:{
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false,
                        isDefault: true
                      }
                    }) {
                    edges {
                      node {
                        id
                        referenceId
                        name
                        hasMemberUsersConnection(where: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                        }
                      }) {
                          edges {
                            node {
                              referenceId
                            }
                          }
                        }
                        issueRequestTypeConnection(where: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          language: "${language}"
                        }
                      }) {
                          edges {
                            node {
                              code
                            }
                          }
                        }
                      }
                    }
                  }
                  workSpaceEnvironmentsConnection(where: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false
                          
                        }
                      }) {
                    edges {
                      node {
                        id
                        requestTypeByConnection(where: {
                        edge: {
                          isCanceled: false,
                          isDeleted: false
                        },
                        node: {
                          isCanceled: false,
                          isDeleted: false,
                          language: "${language}"
                        }
                      }) {
                          edges {
                            node {
                              id
                              code
                            }
                          }
                        }
                      }
                    }
                  }
            }
        `,
        where: {
         
          id: +workSpaceId,
          isCanceled: false,
          isDeleted: false,
        },
      });

      

      return workSpaceNode[0];

    } catch (e) {
      throw e;
    }
  }

  async getAllWorkSpacesWithStructures(header) {
    try {
      let { realm } = header;
      const workSpaceNodes = await this.workSpaceModel.find({
        selectionSet: `
          {
            id
            key
            name
            workSpaceEnvironments {
              id
              FacilityStructure {
                name
                key
                type
              }
            }
          }
          `,
        where: {
          isCanceled: false,
          isDeleted: false,
        },
      });

      return workSpaceNodes;
    } catch (e) {
      throw e;
    }
  }
  async getWorkSpaceWithStructuresById(id, header) {
    try {
      let { realm } = header;
      const workSpaceNodes = await this.workSpaceModel.find({
        selectionSet: `
          {
            id
            key
            name
            workSpaceEnvironments {
              id
              FacilityStructure {
                name
                key
                type
              }
            }
          }
          `,
        where: {
          id: parseInt(id, 10),
          isCanceled: false,
          isDeleted: false,
        },
      });

      return workSpaceNodes;
    } catch (e) {
      throw e;
    }
  }

  async getAllWorkSpaces(header) {
    try {
      let { realm } = header;

      const workSpaceNodes = await this.workSpaceModel.find({
        selectionSet: `
        {   
            id
            key
            name

            workSpaceEnvironmentsConnection(where: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: { 
                    isCanceled: false,
                    isDeleted: false
                  }
                }) {
                      edges {
                      node {
                        id
                        requestTypeByConnection(where: {
                          edge: {
                            isCanceled: false,
                            isDeleted: false
                          },
                          node: {
                            isCanceled: false,
                            isDeleted: false
                      }
                    }) {
                      edges {
                        node {
                          id
                          key
                          code
                        }
                      }
                    }
                  }
              }
            }
          }
        `,
        where: {
          parentOfWorkSpaceConnection_SOME: {
            edge: {
              isCanceled: false,
              isDeleted: false,
            },
            node: {
              isCanceled: false,
              isDeleted: false,
              realm,
            },
          },
          isCanceled: false,
          isDeleted: false,
        },
      });

      return workSpaceNodes;
    } catch (e) {
      throw e;
    }
  }

  async getAllWorkSpacesOnRealm(header) {
    try {
      const { realm } = header;
      const workSpaces = await this.workSpaceMainModel.find({
        selectionSet: `
         {  
            parentOfWorkSpacesConnection(where: {
              edge: {
                isCanceled: false,
                isDeleted: false
              },
              node: {
                isCanceled: false,
                isDeleted: false
              }
            }) {
              edges {
                node {
                  id
                  name
                  key

                  workSpaceEnvironmentsConnection(where: {
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false
                      }
                    }) {
                          edges {
                            node {
                              requestTypeByConnection(where: {
                      edge: {
                        isCanceled: false,
                        isDeleted: false
                      },
                      node: {
                        isCanceled: false,
                        isDeleted: false
                      }
                    }) {
                        edges {
                          node {
                            id
                            code
                            language
                            name
                          }
                        }
                      }
                    }
                  }
                }
                }
              }
            }
          }

        `,
        where: {
          isCanceled: false,
          isDeleted: false,
          realm,
        },
      });
      return workSpaces?.[0]?.parentOfWorkSpacesConnection?.edges;
    } catch (error) {
      throw error;
    }
  }

   async getUserGroupOfContainer(header, id) {
     try {
       const containerUserGroup = await this.workSpaceModel.find({
         where: {
     
           isCanceled: false,
           isDeleted: false,
         },
          selectionSet: `
            {
                id
                hasMemberUsersConnection(where:  {edge: {
                  isCanceled: false,
                  isDeleted: false
                },
                node: {
                  isCanceled: false,
                  isDeleted: false
        }}) {
                  edges {
                    node {
                      referenceId
                    }
                  }
                }
                usingWorkspaceAsUserGroupUserGroupsConnection(where:  {edge: {
                  isCanceled: false,
                  isDeleted: false
                },
                node: {
                  isCanceled: false,
                  isDeleted: false,
                  referenceId: "${id}"
        }}) {
                  edges {
                    node {
                      id
                                  isDefault
                                  referenceId
                                  name
                                  email
                      issueRequestTypeConnection(where:  {edge: {
                  isCanceled: false,
                  isDeleted: false
                },
                node: {
                  isCanceled: false,
                  isDeleted: false
        }}) {
                        edges {
                          node {
                            code
                            name
                          }
                        }
                      }
                      hasMemberUsersConnection(where: {edge: {
                  isCanceled: false,
                  isDeleted: false
                },
                node: {
                  isCanceled: false,
                  isDeleted: false
        }}) {
                        edges {
                          node {
                            referenceId
                          }
                        }
                      }
                    }
                  }
                }
              }
          `
       });

      

       return containerUserGroup?.length > 0 ? containerUserGroup : containerUserGroup ? [containerUserGroup] : [];
     } catch (error) {
       throw error;
     }
   }


  async makeAdminUserOfGroup(usersAdminToUserGroupDto: UsersAdminToUserGroupDto, header: any) {
    try {
      const { realm , authorization, customRoleType} = header;
      const { userIdArray, groupId, processType } = usersAdminToUserGroupDto;

      if (customRoleType && customRoleType == 2) {
         const roles = await this.groupsIManage(header);
         if (!roles || roles.length == 0 || !roles.includes(groupId)) {
           throw new HttpException('You are not allowed to make admin for this group', 403);
         }
      }
      
      let currentDateTimeAsUTCStr = getCurrentTimeForTimeZone('UTC');
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(currentDateTimeAsUTCStr);

      // Add or remove users from the group based on processType
      let result;
      let userIdArrayFiltered = [];
      switch (processType) {
        case ProcessType.ADD:

        const userIdArrayInput = userIdArray.map((user) => `"${user?.id}"`).join(",");
        const groupAdminUsers = await this.userGroupVirtualWorkSpaceModel.find({
          where: {
            referenceId: groupId,
            isCanceled: false,
            isDeleted: false
          },
          selectionSet: `
            {
              hasGroupAdminUsersConnection(where: {
              node:{isDeleted:false, isCanceled:false, referenceId_IN: [${userIdArrayInput}] },
              edge:{isDeleted:false, isCanceled:false}
              
              }) {
                edges {
                  node {
                    referenceId
                  }
                }
              }
            }
          `
        });

        for (let i in userIdArray) {
          const user = userIdArray[i];
          const admUser = groupAdminUsers?.[0]?.hasGroupAdminUsersConnection?.edges?.filter((adminUser) => adminUser?.node?.referenceId === user?.id);
          if (!admUser || admUser.length === 0) {
            userIdArrayFiltered.push(user?.id);
          }
        }
      


        result = await this.userGroupVirtualWorkSpaceModel.update({
              where: {
                referenceId: groupId,
                isCanceled:false,
                isDeleted:false
              },
              connect: {
                hasGroupAdminUsers: [{
                  where: {
                    node: {
                      isCanceled: false,
                      isDeleted: false,
                      referenceId_IN: userIdArrayFiltered,
                    }
                  },
                  edge: {
                    isCanceled: false, isDeleted:false, updatedAt: currentDateTimeAsUTC, createdAt: currentDateTimeAsUTC
                  },
                  overwrite:false
                }]
              }

            })
       
          break;

        default:
          result =   await this.userGroupVirtualWorkSpaceModel.update({
              where: {
                referenceId: groupId,
                isCanceled:false,
                isDeleted:false
              },
              update: {
                hasGroupAdminUsers: [{
                  where: {
                    node: {
                      isCanceled: false,
                      isDeleted: false,
                      referenceId_IN: userIdArray.map((user) => user.id),
                    },
                    edge: {
                      isCanceled: false,
                      isDeleted: false
                    }
                  },
                  update: {
                    edge: {
                     isDeleted:true, updatedAt: currentDateTimeAsUTC
                   }
                  }
                
                }]
              }

            })
          break;
      }
      console.log(result);
      return result;
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

    async groupsIManage(header) {
    try {
      let { userid } = header;

      const userGroupNodes = await this.userGroupVirtualWorkSpaceModel.find({
        selectionSet: `
        {   
            referenceId
            name
            id
            hasGroupAdminUsersConnection(where: {
                  edge: {
                    isCanceled: false,
                    isDeleted: false
                  },
                  node: { 
                    isCanceled: false,
                    isDeleted: false,
                    referenceId: "${userid}"
                  }
                }) {
                    edges {
                      node {
                        referenceId
                      }
                    }
              }
          }
        `,
        where: {
          isCanceled: false,
          isDeleted: false
        }    
      });
      const userGroupIds = [];
      for (const node of userGroupNodes) {
         if (node?.hasGroupAdminUsersConnection?.edges?.length > 0) {
            userGroupIds.push(node.referenceId);
         }
      }
      return userGroupIds;
    } catch (e) {
      throw e;
    }
  }

  async getAllUsersOfGroups(header, groupId) {
    try {
       const {realm} = header
       const list = await this.userGroupVirtualWorkSpaceModel.find({
        where: {
          isDeleted:false, isCanceled:false, referenceId: groupId ,
        },
        selectionSet: `
        {
           hasMemberUsersConnection (where: {node: {isDeleted:false, isCanceled:false}, edge:{isDeleted:false, isCanceled:false}} ) {
             edges {
               node {
                 referenceId
               }
             }
           }
         }    
        `
        }
       )
       const userIds = list?.[0]?.hasMemberUsersConnection?.edges?.map((item) => {
          return {id:item?.node?.referenceId}
       })
       return userIds;
    }
    catch (error) {
       throw error;
    }
  }

  async getWorkSpaceGroups(workSpaceId: string, header) {
    try {

      const groups = await this.workSpaceModel.find({
        where: {id: +workSpaceId, isCanceled:false, isDeleted:false},
        selectionSet:`{
    usingWorkspaceAsUserGroupUserGroupsConnection (where: {node:{isDeleted:false, isCanceled:false},
      edge:{isDeleted:false, isCanceled:false}} ) {
      edges {
        node {
          referenceId
          name
        }
      }
    }
  }`
      })
      const groupsArray = groups?.[0]?.usingWorkspaceAsUserGroupUserGroupsConnection?.edges?.map((item) => {
        return {id: item?.node?.referenceId, name:item?.node?.name}
      })
      return groupsArray
    }
    catch(error) {
      return []
      //throw error
    }
  }

  async softDeleteDefaultLocationByUser(userReferenceId: string) {
    const userVirtualWorkSpace = this.userVirtualWorkSpaceModel;

    await userVirtualWorkSpace.update({
      where: { referenceId: userReferenceId, isDeleted: false, isCanceled: false },
      update: {
        defaultLocation: [
          {
            where: { edge: { isDeleted: false, isCanceled: false } },
            update: { edge: { isDeleted: true, isCanceled: false } },
          },
        ],
      },
    });

    return true;
  }

  async createDefaultLocationRelationship(userReferenceId: string, spaceReferenceId: string) {
    const userVirtualWorkSpace = this.userVirtualWorkSpaceModel;

    // Create or update the default location relationship
    await userVirtualWorkSpace.update({
      where: { referenceId: userReferenceId, isDeleted: false, isCanceled: false },
      update: {
        defaultLocation: [
          {
            connect: [
              {
                where: { node: { referenceId: spaceReferenceId } },
                edge: { isDeleted: false, isCanceled: false },
              },
            ],
          },
        ],
      },
    });

    return true;
  }

}
