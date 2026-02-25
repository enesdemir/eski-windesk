import {
  FacilityStructureMainModel,
  FacilityStructureVirtualTaskModel,
  FolderModel,
  ProjectModel,
  UserGroupVirtualWorkSpaceModel,
  UserMainModel,
  UserVirtualWorkSpaceModel,
  WorkSpaceModel,
} from 'src/ogm/types/type-definition.ogm.GENERIC';
import {
  AddGroupToContainerDto,
  AddUserGroupToFolderDto,
  AddUserGroupToProjectDto,
  AddUserGroupToWorkSpaceDto,
  AddUsersToFolderGroupDto,
  AddUsersToProjectGroupDto,
  AddUserToContainerGroupDto,
  AddUserToFolderDto,
  AddUserToProjectDto,
  AddUserToWorkSpaceGroupDto,
  ContainerType,
  DeleteUserToContainerGroupDto,
  UpdateGroupToContainerDto,
} from 'src/workspace/dto/all-workspace-user.dtos';
import { CreateDocumentToContainerDto } from 'src/workspace/dto/container.dto';
import { CreateDocumentDto } from 'src/workspace/dto/create-document.dto';
import { UserCreateArrayDto, WorkSpaceWorkFlow } from 'src/workspace/dto/create-workspace.dto';
import { UserDto, UserGroupDto, UsersAdminToUserGroupDto } from 'src/workspace/dto/user-or-usergroup.dto';
import { CreateFileDto } from '../commonDto/create.file.dto';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import { IdentifierLabelPaginationDto } from '../commonDto/identifier.label.pagination.dto';
import { IdentifierLabelSearchDto } from '../commonDto/identifier.label.search.dto';
import { LazyLoadingPathIdDto } from '../dto/lazy.loading.path.id';
import { LazyLoadingPathByIdDto } from '../dto/lazy.loading.path.id.dto';
import { PaginationParams } from '../dto/pagination.query';
import { BufferedFile } from './file.model';

export interface WorkOrderInterface<T> {
  getWorkSpace(header, workSpaceId: string, userId?: string);
  getAllWorkSpaces(header);
  getAllWorkSpacesWithStructures(header);
  getWorkSpaceWithStructuresById(id: string, header);
  getAllUsersOfGroups(header, groupId:string);
  /**
   * Create method  for Repository
   */
  create(data: T | any, header): any;

  /**
   * Update method for Repository
   */
  update(id: string, data: T | any, header): any;

  /**
   * delete method for Repository
   */
  delete(id: string, header): any;

  createFolder(data: T | any, header): any;
  updateFolder(id: string, data: T | any, header): any;
  deleteFolder(id: string, header): any;

  createProject(data: T | any, header, ws: T | any): any;
  updateProject(id: string, data: T | any, header): any;
  deleteProject(id: string, header): any;

  /**
   * FindOneByRealm method for Repository
   */
  findAllByRealm(neo4jQuery: PaginationParams, header);

  /**
   * FindOneById method for Repository
   */
  findOneById(id: string, header);

  findChildrenOfWorkSpaceAsTree(id: string, header);

  findOneLevelOfWorkSpaceTree(data: T | any, header);

  /**
   * addUserToAWorkSpace method for Repository
   */

  uploadSingle(header, parent: any, file: BufferedFile);
  deleteFile(id: string, header): any;
  updateDocumentNode(id, parent): any;

  findParentChildren(identifierLabelPaginationDto: IdentifierLabelPaginationDto, header);

  findChildNodeOfWorkspaceById(identifierLabelDto: IdentifierLabelDto, header);

  findWithSearchString(header, neo4jQuery: PaginationParams, idLabelSearchString: IdentifierLabelSearchDto);

  //addUserToAWorkSpace(id:string,userId:string,header);
  addUserToWorkSpace(data: UserCreateArrayDto, workSpaceId: string, header);
  addUsersToWorkSpaceGroup(data: AddUserToWorkSpaceGroupDto, header);
  /**
   * addUserGroupToAWorkSpace method for Repository
   */
  addUserGroupToWorkSpace(data: AddUserGroupToWorkSpaceDto, header);

  /**
   * removeUserFromAWorkSpace method for Repository
   */
  removeUserFromAWorkSpace(id: string, userId: string, header);
  /**
   * removeUserGroupFromAWorkSpace method for Repository
   */
  removeUserGroupFromAWorkSpace(id: string, userGroupId: string, header);

  /**
   * addDefaultWorkSpace method for Repository
   */
  addDefaultWorkSpace(id: string, userId: string, header, isNewUser?: boolean);
  /**
   * deleteDefaultWorkSpace method for Repository
   */
  deleteDefaultWorkSpace(id: string, userId: string, header);

  /**
   * addPinnedWorkSpace method for Repository
   */
  addPinnedWorkSpace(id: string, userId: string, header);
  /**
   * deletePinnedWorkSpace method for Repository
   */
  deletePinnedWorkSpace(id: string, userId: string, header);

  /**
   * getDefaultWorkSpaceOfUser method for Repository
   */
  getDefaultWorkSpaceOfUser(userId: string, header);

  /**
   * getPinnedWorkSpacesOfUser method for Repository
   */
  getPinnedWorkSpacesOfUser(userId: string, header);

  getWorkSpaceGroupsByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header);
  getWorkSpaceUsersByWorkSpaceId(id: string, neo4jQuery: PaginationParams, header);

  getFolderUserGroupsByWorkSpaceIdAndFolderId(id: string, folderId: string, neo4jQuery: PaginationParams, header);
  getFolderUsersByWorkSpaceIdAndFolderId(id: string, folderId: string, neo4jQuery: PaginationParams, header);
  // getUsersOfAnUserGroupOfFolder(id:string,folderId:string,groupId:string,header);
  getUsersOfAnUserGroupOfFolder(id: string, folderId: string, groupId: string, neo4jQuery: PaginationParams, header);
  addUsersToFolder(data: AddUserToFolderDto, header);
  addUsersToFolderGroup(data: AddUsersToFolderGroupDto, header);
  addUserGroupToFolder(data: AddUserGroupToFolderDto, header);

  getProjectUserGroupsByWorkSpaceIdAndProjectId(id: string, projectId: string, neo4jQuery: PaginationParams, header);
  getProjectUsersByWorkSpaceIdAndProjectId(id: string, projectId: string, neo4jQuery: PaginationParams, header);
  getUsersOfAnUserGroupOfProject(id: string, projectId: string, groupId: string, neo4jQuery: PaginationParams, header);
  addUsersToProject(data: AddUserToProjectDto, header);
  addUsersToProjectGroup(data: AddUsersToProjectGroupDto, header);
  addUserGroupToProject(data: AddUserGroupToProjectDto, header);

  getUserByReferenceId(referenceId: string, header);

  getPathById(lazyLoadingPathByIdDto: LazyLoadingPathByIdDto, header);

  getUsersOrUserGroupsOfContainer(idLabel: IdentifierLabelDto, header);

  getWorkSpaceUsersByWorkSpaceIdWithoutRoles(id: string, neo4jQuery: PaginationParams, header);

  getWorkSpaceUsersByWorkSpaceIdWithSearchString(
    id: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  );
  getFolderUsersByWorkSpaceIdAndFolderIdWithSearchString(
    id: string,
    folderId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  );
  getProjectUsersByWorkSpaceIdAndProjectIdWithSearchString(
    id: string,
    projectId: string,
    neo4jQuery: PaginationParams,
    searchString: string,
    header,
  );

  getUsersOfAnUserGroupOfWorkSpace(id: string, groupId: string, neo4jQuery: PaginationParams, header);
  getWorkSpaceWorkflows(workSpaceId: string, header);

  getVirtualUser({ referenceId });
  getWorkSpacesOfUser({ user: { userNodeId, userReferenceId } });

  deleteUserFromWorkspace(userIdArray: { id: string }[], workSpaceId: string, header);

  userVirtualWorkSpaceModel: UserVirtualWorkSpaceModel;
  facilityStructureVirtualTaskModel: FacilityStructureVirtualTaskModel;
  userMainModel: UserMainModel;
  facilityStructureMainModel: FacilityStructureMainModel;
  projectModel: ProjectModel;
  folderModel: FolderModel;
  workSpaceModel: WorkSpaceModel;
  userGroupVirtualWorkSpaceModel: UserGroupVirtualWorkSpaceModel;

  deleteWorkSpaceGroup(groupId: string, workSpaceId: string, header);
  addWorkFlowToWorkSpace(workSpaceWorkFlow: WorkSpaceWorkFlow, header);

  addTaskTemplateToWorkSpace(taskWorkFlows: IdentifierLabelDto, header);

  getAllWorkSpacesOnRealm(header);

  getUserGroupOfContainer(header, id);

  makeAdminUserOfGroup(usersAdminToUserGroupDto: UsersAdminToUserGroupDto, header: any);

  groupsIManage(header: any);

  getWorkSpaceGroups(workSpaceId: string, header)

  // default location methods for UserVirtualWorkSpace
  softDeleteDefaultLocationByUser(userReferenceId: string);
  createDefaultLocationRelationship(userReferenceId: string, spaceReferenceId: string);
}

export interface ContainerInterface {
  addUsersToContainerGroup(data: AddUserToContainerGroupDto, header);
  /**
   * addUserGroupToAWorkSpace method for Repository
   */
  addGroupToContainer(data: AddGroupToContainerDto, header);

  updateWorkSpaceGroupName(data: UpdateGroupToContainerDto);

  addDocumentToContainer(data: CreateDocumentToContainerDto, file: Express.Multer.File, header);
  deleteUsersFromGroup(data: DeleteUserToContainerGroupDto, header);
  deleteContainerGroup(containerType: ContainerType, groupId: string, containerId: string, header);
}
