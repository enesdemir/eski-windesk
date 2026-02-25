import { WorkOrderInterface } from './../common/interface/workorder.interface';

/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable, Logger } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { WorkSpace } from './entities/workSpace.entity';
import { UpdateWorkSpaceDto } from './dto/update-workspace.dto';
import { CreateWorkSpaceDto, UserCreateArrayDto, WorkSpaceWorkFlow } from './dto/create-workspace.dto';
import { UserDto, UserGroupDto, UsersAdminToUserGroupDto } from './dto/user-or-usergroup.dto';
import { CreateFolderDto } from './dto/create-folder.dto';
import { UpdateFolderDto } from './dto/update-folder.dto';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { IdentifierLabelDto } from 'src/common/commonDto/identifier.label.dto';
import { BufferedFile } from 'src/common/interface/file.model';
import { CreateFileDto } from 'src/common/commonDto/create.file.dto';
import { CreateDocumentDto } from './dto/create-document.dto';
import { IdentifierLabelPaginationDto } from 'src/common/commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from 'src/common/commonDto/identifier.label.search.dto';
import {
  AddUserGroupToFolderDto,
  AddUserGroupToProjectDto,
  AddUserGroupToWorkSpaceDto,
  AddUsersToFolderGroupDto,
  AddUsersToProjectGroupDto,
  AddUserToFolderDto,
  AddUserToProjectDto,
  AddUserToWorkSpaceGroupDto,
} from './dto/all-workspace-user.dtos';
import { LazyLoadingDto } from './dto/lazy.loading.dto';
import { LazyLoadingPathIdDto } from 'src/common/dto/lazy.loading.path.id';
import { LazyLoadingPathByIdDto } from 'src/common/dto/lazy.loading.path.id.dto';
import { WorkSpaceRepository } from './repositories/workSpace.repository';
import * as moment from 'moment';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { getCurrentTimeForTimeZone } from 'src/common/func/common.func';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { sendTaskNotificationEmail } from 'src/common/notification/notification.send.func';
import { ConfigService } from '@nestjs/config';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { FacilityStructureVirtualTaskUpdateInput } from 'src/ogm/types/type-definition.ogm.GENERIC';
import { v4 as uuidv4 } from 'uuid';

function generateUuid() {
  return uuidv4();
}

/**
 * WorkSpace Service
 */
@Injectable()
export class WorkSpaceService {
  private readonly logger = new Logger(WorkSpaceService.name);
  /**
   * Get workSpaceRepository instance from BaseInterfaceRepository
   * @param {WorkOrderInterface} WorkOrderInterface
   */
  constructor(
    @Inject(RepositoryEnums.WORKSPACE)
    private readonly workSpaceRepository: WorkOrderInterface<WorkSpace>,
    private readonly neo4jService: Neo4jService,
    private readonly kafkaService: NestKafkaService,
    private readonly configService: ConfigService,
    private readonly httpService: HttpRequestHandler,
  ) { }

  async create(createData: CreateWorkSpaceDto, header) {
    return await this.workSpaceRepository.create(createData, header);
  }

  async addWorkFlowToWorkSpace(workSpaceWorkFlow: WorkSpaceWorkFlow, header) {
    return await this.workSpaceRepository.addWorkFlowToWorkSpace(workSpaceWorkFlow, header);
  }

  // async update(id: string, data: UpdateWorkSpaceDto, header) {
  //   return await this.workSpaceRepository.update(id, data, header);
  // }  //gecici kapatıldı
  async update(id: string, data: any, header) {
    return await this.workSpaceRepository.update(id, data, header);
  }

  async delete(id: string, header) {
    return await this.workSpaceRepository.delete(id, header);
  }

  /**
   * FindAllByRealm method for Repository
   */

  async findAllByRealm(neo4jQuery: PaginationParams, header: string) {
    return this.workSpaceRepository.findAllByRealm(neo4jQuery, header);
  }
  /**
   * FindOneById method for Repository
   */

  async findOneById(id: string, header) {
    return await this.workSpaceRepository.findOneById(id, header);
  }

  /**
   * Find chidren of workspace as tree
   *    */

  async findChildrenOfWorkSpaceAsTree(id: string, header) {
    return await this.workSpaceRepository.findChildrenOfWorkSpaceAsTree(id, header);
  }

  async findOneLevelOfWorkSpaceTree(lazyLoadingDto: LazyLoadingDto, header) {
    return await this.workSpaceRepository.findOneLevelOfWorkSpaceTree(lazyLoadingDto, header);
  }
  ////////////////////////////////////////////////////////////////////////////////////////////

  ///////////// FILE UPLOAD and OTHER FILE OPERATIONS  /////////////////////////////////////

  async uploadSingle(header, parent: CreateDocumentDto, file: BufferedFile) {
    return await this.workSpaceRepository.uploadSingle(header, parent, file);
  }

  async deleteFile(id: string, header) {
    return await this.workSpaceRepository.deleteFile(id, header);
  }

  async updateFile(id: string, header, parent: CreateDocumentDto, file: BufferedFile) {
    try {
      if (!!file) {
        await this.workSpaceRepository.deleteFile(id, header);
        return await this.workSpaceRepository.uploadSingle(header, parent, file);
      } else {
        return await this.workSpaceRepository.updateDocumentNode(id, parent);
      }
    } catch (e) {
      throw e;
    }
  }

  //////////////////////////////////////////////////////////////////////////////////////////

  async createFolder(createData: CreateFolderDto, header) {
    return await this.workSpaceRepository.createFolder(createData, header);
  }

  async updateFolder(id: string, data: UpdateFolderDto, header) {
    return await this.workSpaceRepository.updateFolder(id, data, header);
  }

  async deleteFolder(id: string, header) {
    return await this.workSpaceRepository.deleteFolder(id, header);
  }
  ////////////////////////////////////////////////////////////////////////////////////////////

  async createProject(createData: CreateProjectDto, header) {
    let ws = await this.getContainersWorkSpace(header, +createData?.idLabel?.identifier, createData?.idLabel?.label);
    let wsNode = await this.getWorkSpace(header, ws);
    return await this.workSpaceRepository.createProject(createData, header, wsNode.timezone);
  }

  async updateProject(id: string, data: UpdateProjectDto, header) {
    return await this.workSpaceRepository.updateProject(id, data, header);
  }

  async deleteProject(id: string, header) {
    return await this.workSpaceRepository.deleteProject(id, header);
  }

  /////////////////////////////////// FOLDER-PROJECT (FP)//////////////////////////////////////////////////////////

  async findParentChildren(identifierLabelPaginationDto: IdentifierLabelPaginationDto, header) {
    return await this.workSpaceRepository.findParentChildren(identifierLabelPaginationDto, header);
  }

  async findChildNodeOfWorkspaceById(identifierLabelDto: IdentifierLabelDto, header) {
    return await this.workSpaceRepository.findChildNodeOfWorkspaceById(identifierLabelDto, header);
  }
  ///////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  async findWithSearchString(header, neo4jQuery: PaginationParams, idLabelSearchString: IdentifierLabelSearchDto) {
    return await this.workSpaceRepository.findWithSearchString(header, neo4jQuery, idLabelSearchString);
  }

  async addUserToWorkSpace(data: UserCreateArrayDto, workSpaceId: string, header) {
    return await this.workSpaceRepository.addUserToWorkSpace(data, workSpaceId, header);
  }

  async addUserGroupToWorkSpace(data: AddUserGroupToWorkSpaceDto, header) {
    return await this.workSpaceRepository.addUserGroupToWorkSpace(data, header);
  }

  async addUsersToWorkSpaceGroup(data: AddUserToWorkSpaceGroupDto, header) {
    return await this.workSpaceRepository.addUsersToWorkSpaceGroup(data, header);
  }

  async removeUserFromAWorkSpace(id: string, userId: string, header) {
    return await this.workSpaceRepository.removeUserFromAWorkSpace(id, userId, header);
  }

  async removeUserGroupFromAWorkSpace(id: string, userGroupId: string, header) {
    return await this.workSpaceRepository.removeUserGroupFromAWorkSpace(id, userGroupId, header);
  }

  async addDefaultWorkSpace(id: string, userId: string, header, isNewUser?: boolean) {
    return await this.workSpaceRepository.addDefaultWorkSpace(id, userId, header, isNewUser);
  }

  async deleteDefaultWorkSpace(id: string, userId: string, header) {
    return await this.workSpaceRepository.deleteDefaultWorkSpace(id, userId, header);
  }

  async addPinnedWorkSpace(id: string, userId: string, header) {
    return await this.workSpaceRepository.addPinnedWorkSpace(id, userId, header);
  }

  async deletePinnedWorkSpace(id: string, userId: string, header) {
    return await this.workSpaceRepository.deletePinnedWorkSpace(id, userId, header);
  }

  async getDefaultWorkSpaceOfUser(userId: string, header) {
    return await this.workSpaceRepository.getDefaultWorkSpaceOfUser(userId, header);
  }

  async getPinnedWorkSpacesOfUser(userId: string, header) {
    return await this.workSpaceRepository.getPinnedWorkSpacesOfUser(userId, header);
  }

  async getWorkSpaceGroupsByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getWorkSpaceGroupsByWorkSpaceId(id, neo4jQuery, header);
  }

  async getWorkSpaceUsersByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getWorkSpaceUsersByWorkSpaceId(id, neo4jQuery, header);
  }

  async getFolderUserGroupsByWorkSpaceIdAndFolderId(
    id: string,
    folderId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    return await this.workSpaceRepository.getFolderUserGroupsByWorkSpaceIdAndFolderId(id, folderId, neo4jQuery, header);
  }

  async getFolderUsersByWorkSpaceIdAndFolderId(id: string, folderId: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getFolderUsersByWorkSpaceIdAndFolderId(id, folderId, neo4jQuery, header);
  }

  async getUsersOfAnUserGroupOfFolder(
    id: string,
    folderId: string,
    groupId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    return await this.workSpaceRepository.getUsersOfAnUserGroupOfFolder(id, folderId, groupId, neo4jQuery, header);
  }

  async addUsersToFolder(data: AddUserToFolderDto, header) {
    return await this.workSpaceRepository.addUsersToFolder(data, header);
  }

  async addUsersToFolderGroup(data: AddUsersToFolderGroupDto, header) {
    return await this.workSpaceRepository.addUsersToFolderGroup(data, header);
  }

  async addUserGroupToFolder(data: AddUserGroupToFolderDto, header) {
    return await this.workSpaceRepository.addUserGroupToFolder(data, header);
  }

  async getProjectUserGroupsByWorkSpaceIdAndProjectId(
    id: string,
    projectId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    return await this.workSpaceRepository.getProjectUserGroupsByWorkSpaceIdAndProjectId(
      id,
      projectId,
      neo4jQuery,
      header,
    );
  }

  async getProjectUsersByWorkSpaceIdAndProjectId(id: string, projectId: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getProjectUsersByWorkSpaceIdAndProjectId(id, projectId, neo4jQuery, header);
  }
  async getUsersOfAnUserGroupOfProject(
    id: string,
    projectId: string,
    groupId: string,
    neo4jQuery: PaginationParams,
    header,
  ) {
    return await this.workSpaceRepository.getUsersOfAnUserGroupOfProject(id, projectId, groupId, neo4jQuery, header);
  }

  async addUsersToProject(data: AddUserToProjectDto, header) {
    return await this.workSpaceRepository.addUsersToProject(data, header);
  }

  async addUsersToProjectGroup(data: AddUsersToProjectGroupDto, header) {
    return await this.workSpaceRepository.addUsersToProjectGroup(data, header);
  }

  async addUserGroupToProject(data: AddUserGroupToProjectDto, header) {
    return await this.workSpaceRepository.addUserGroupToProject(data, header);
  }

  async getPathById(lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, header) {
    return await this.workSpaceRepository.getPathById(lazyLoadingPathByIdDto, header);
  }

  async getUsersOrUserGroupsOfContainer(idLabel: IdentifierLabelDto, header) {
    return await this.workSpaceRepository.getUsersOrUserGroupsOfContainer(idLabel, header);
  }

  async getWorkSpaceUsersByWorkSpaceIdWithoutRoles(id: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getWorkSpaceUsersByWorkSpaceIdWithoutRoles(id, neo4jQuery, header);
  }

  async getWorkSpaceUsersByWorkSpaceIdWithSearchString(
    id: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    return await this.workSpaceRepository.getWorkSpaceUsersByWorkSpaceIdWithSearchString(
      id,
      neo4jQuery,
      searchString,
      header,
    );
  }

  async getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
    id: string,
    folderId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    return await this.workSpaceRepository.getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
      id,
      folderId,
      neo4jQuery,
      searchString,
      header,
    );
  }

  async getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
    id: string,
    projectId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  ) {
    return await this.workSpaceRepository.getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
      id,
      projectId,
      neo4jQuery,
      searchString,
      header,
    );
  }

  async getUsersOfAnUserGroupOfWorkSpace(id: string, groupId: string, neo4jQuery: PaginationParams, header) {
    return await this.workSpaceRepository.getUsersOfAnUserGroupOfWorkSpace(id, groupId, neo4jQuery, header);
  }

  async getWorkSpaceWorkflows(workspaceId: string, header) {
    return await this.workSpaceRepository.getWorkSpaceWorkflows(workspaceId, header);
  }

  async getUserWorkSpaces({ userReferenceId }) {
    try {
      const userRecord = await this.workSpaceRepository.getVirtualUser({
        referenceId: userReferenceId,
      });

      const workspaces = await this.workSpaceRepository.getWorkSpacesOfUser({
        user: {
          userNodeId: userRecord.identity.low,
          userReferenceId: userRecord.properties.referenceId,
        },
      });

      return workspaces.map((item) => ({
        id: item.identity.low,
        labels: item.labels,
        properties: item.properties,
      }));
    } catch (e) {
      throw e;
    }
  }

  async deleteUserFromWorkspace(userIdArray: { id: string }[], workspaceId: string, header) {
    return await this.workSpaceRepository.deleteUserFromWorkspace(userIdArray, workspaceId, header);
  }

  /////////////////////////////////////   OGM  ////////////////////////////////////////////77
  async getUser(header) {
    try {
      let { realm, language, user } = header;

      const userNode = await this.workSpaceRepository.userVirtualWorkSpaceModel.find({
        selectionSet: `
        { 
          id
          name
          workSpacesHasMember {
            parentOfWorkSpace (where: {realm:"${realm}" } ) {
             name 
            } 
           }
        }
        `,
        where: {
          referenceId: user.id,
        },
      });

      return userNode[0];
    } catch (e) {
      throw e;
    }
  }

  async deleteSubSlaApproverRelations(subSlaId, header) {
    try {
      let { realm, language, user } = header;
      let currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      const relations = await this.workSpaceRepository.userGroupVirtualWorkSpaceModel.update({
        update: {
          userGroupForSubSlaOut: [
            {
              update: {
                edge: {
                  deletedDate: currentDateTimeAsUTC,
                  deleteType: 'perm',
                  subSlaId: +subSlaId,
                },
              },
              where: {
                edge: {
                  deleteType: 'temp',
                  isDeleted: true,
                  isCanceled: false,
                  subSlaId: +subSlaId,
                },
              },
            },
          ],
        },
      });

      return 'Relations Deleted';
    } catch (e) {
      throw e;
    }
  }
  async deleteWorkSpaceGroup(groupId: string, workSpaceId: string, header) {
    return await this.workSpaceRepository.deleteWorkSpaceGroup(groupId, workSpaceId, header);
  }

  /**
   * 
   for folders, projects container and other related nodes to workspace, return theirs workspace node 
   */
  async getContainersWorkSpace(header, containerId, containerLabel) {
    try {
      let { realm, language, user } = header;
      let workSpace;
      let modelArray = containerLabel[0].split('');

      modelArray[0] = modelArray[0].toLowerCase();
      let model = '';
      modelArray.map((m) => (model += m));
      model = model + 'Model';

      containerLabel[0] != 'WorkSpace'
        ? (workSpace = await this.workSpaceRepository[model].find({
          selectionSet: `
          { 
           workSpace(containerId: ${containerId}, realm:"${realm}")
          }
          `,
          where: {
            id: +containerId,
          },
        }))
        : (workSpace = await this.workSpaceRepository.workSpaceModel.find({
          selectionSet: `
          { 
           id
          }
          `,
          where: {
            id: +containerId,
            isDeleted: false,
            isCanceled: false,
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
          },
        }));

      return workSpace[0]?.workSpace ? workSpace[0]?.workSpace : workSpace[0]?.id ? workSpace[0]?.id : undefined;
    } catch (e) {
      throw e;
    }
  }

  async getWorkSpace(header, workSpaceId, userId?: string) {
    try {
      return await this.workSpaceRepository.getWorkSpace(header, workSpaceId, userId);
    } catch (e) {
      throw e;
    }
  }
  async getAllWorkSpacesWithStructures(header) {
    try {
      return await this.workSpaceRepository.getAllWorkSpacesWithStructures(header);
    } catch (e) {
      throw e;
    }
  }
  async getWorkSpaceWithStructuresById(workSpaceId, header) {
    try {
      return await this.workSpaceRepository.getWorkSpaceWithStructuresById(workSpaceId, header);
    } catch (e) {
      throw e;
    }
  }
  async getAllWorkSpaces(header) {
    try {
      return await this.workSpaceRepository.getAllWorkSpaces(header);
    } catch (e) {
      throw e;
    }
  }

  // async deneme7kafka (){
  //   await sendTaskNotificationEmail(this.kafkaService, "sendEmail", "IFM", ["b9bozkurt959@gmail.com"], "74a7a837-611d-474c-8308-a48e887b7044", {requestedBy: "BERKO",taskCode:"456789",description:"açıklama açıklma"}, "task-create");
  // }

  async addTaskTemplateToWorkSpace(taskWorkFlows: IdentifierLabelDto, header) {
    return await this.workSpaceRepository.addTaskTemplateToWorkSpace(taskWorkFlows, header);
  }

  async getAllWorkSpacesOnRealm(header) {
    return await this.workSpaceRepository.getAllWorkSpacesOnRealm(header);
  }

  async getUserGroupOfContainer(header, id) {
    return await this.workSpaceRepository.getUserGroupOfContainer(header, id);
  }

  async makeAdminUserOfGroup(usersAdminToUserGroupDto: UsersAdminToUserGroupDto, header: any) {
    return await this.workSpaceRepository.makeAdminUserOfGroup(usersAdminToUserGroupDto, header);
  }
  async groupsIManage(header) {
    return await this.workSpaceRepository.groupsIManage(header);
  }

  async getAllUsersOfGroups(header, groupId) {
    return await this.workSpaceRepository.getAllUsersOfGroups(header, groupId);
  }

  async getWorkSpaceGroups(workSpaceId: string, header) {
    return await this.workSpaceRepository.getWorkSpaceGroups(workSpaceId, header);
  }

  async setDefaultLocation(setDefaultLocationInput: { isDefaultLocation: boolean; spaceId?: string }, header) {
    const { user: sessionUser } = header;
    const { realm, authorization } = header;

    if (!sessionUser?.id) {
      return false;
    }

    const userExists = await this.workSpaceRepository.userVirtualWorkSpaceModel.find({
      where: { referenceId: sessionUser?.id, isDeleted: false, isCanceled: false },
    });

    if (setDefaultLocationInput.isDefaultLocation && (!userExists || userExists.length === 0)) {
      const currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));

      let originalNode;
      let userUrl = await this.configService.get("USER_URL") + `/${sessionUser?.id}`;
      originalNode = await this.httpService.get(userUrl, { authorization });
      if (originalNode) {
        let userInfo = {
          isDeleted: false,
          isCanceled: false,
          userName: originalNode?.properties?.username,
          url: userUrl,
          referenceId: sessionUser?.id,
          referenceLabel: ['User'],
          type: 'User',
          urlType: 'GET',
          createdAt: currentDateTimeAsUTC,
          updatedAt: currentDateTimeAsUTC,
          key: generateUuid(),
          name: originalNode?.properties?.firstName + ' ' + originalNode?.properties?.lastName,
        }

        const virtualNodeControlAndCreate = await this.workSpaceRepository.userMainModel.update({
          where: {
            isCanceled: false,
            isDeleted: false,
            realm,
          },
          connectOrCreate: {
            childs: [
              {
                where: {
                  node: {
                    referenceId: sessionUser?.id,

                  },
                },
                onCreate: {
                  node: {
                    ...userInfo,

                  },
                  edge: { isDeleted: false, isCanceled: false },
                },
              },
            ],
          }

        });
      }
    }

    const spaceExists = await this.workSpaceRepository.facilityStructureVirtualTaskModel.find({
      where: { referenceId: setDefaultLocationInput.spaceId, isDeleted: false, isCanceled: false },
    });

    if (setDefaultLocationInput.spaceId && (!spaceExists || spaceExists.length === 0)) {
      const facilityBaseUrl = this.configService.get<string>('FACILITY_URL');
      const currentDateTimeAsUTC = await this.neo4jService.getLocalDateTime(getCurrentTimeForTimeZone('UTC'));
      let spaceName: string | undefined;
      let spaceLabels: string[] = ['Space'];

      if (facilityBaseUrl) {
        try {
          const response = await this.httpService.post(
            `${facilityBaseUrl}/structure/findOne`,
            {
              identifier: setDefaultLocationInput.spaceId,
              label: ['Space'],
            },
            { authorization }
          );

          const resolvedNode = Array.isArray(response) ? response[0] : response;
          const nodeProps = resolvedNode?.properties ?? resolvedNode;
          const nodeLabels = resolvedNode?.labels ?? resolvedNode?.properties?.labels;

          if (nodeProps?.name) {
            spaceName = nodeProps.name;
          }

          if (Array.isArray(nodeLabels) && nodeLabels.length > 0) {
            spaceLabels = nodeLabels;
          }
        } catch (error) {
          this.logger.warn('Failed to fetch facility structure details for default location:', error);
        }
      }

      await this.workSpaceRepository.facilityStructureVirtualTaskModel.create({
        input: [
          {
            referenceId: setDefaultLocationInput.spaceId,
            canDelete: true,
            createdAt: currentDateTimeAsUTC,
            isDeleted: false,
            isCanceled: false,
            key: generateUuid(),
            name: spaceName,
            referenceLabel: spaceLabels,
            type: spaceLabels[0] ?? 'Space',
            updatedAt: currentDateTimeAsUTC,
            url: facilityBaseUrl ? `${facilityBaseUrl}/structure/findOne` : undefined,
            urlType: 'POST',
          },
        ],
      });

      await this.workSpaceRepository.facilityStructureMainModel.update({
        where: {
          isCanceled: false,
          isDeleted: false,
          realm,
        },
        update: {
          childs: [
            {
              connect: [
                {
                  where: { node: { referenceId: setDefaultLocationInput.spaceId } },
                  edge: { isDeleted: false, isCanceled: false },
                },
              ],
            },
          ],
        },
      });
    }

    await this.workSpaceRepository.softDeleteDefaultLocationByUser(sessionUser.id);

    if (setDefaultLocationInput.isDefaultLocation === true) {
      const defaultSpaceId = setDefaultLocationInput.spaceId;

      if (defaultSpaceId) {
        await this.workSpaceRepository.createDefaultLocationRelationship(sessionUser.id, defaultSpaceId);
        return true;
      }

      return false;
    }

    return true;
  }
}
