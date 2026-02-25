import { CreateGroupDto, GroupGetDto, UpdateGroupDto } from 'src/users/dto/create-group.dto';
import {
  LoginDto,
  LoginMobileDto,
  UpdateUserGroupDto,
  UserIdDto,
  UserGetDto,
  AutoRefreshTokenDto,
} from 'src/users/dto/create-user.dto';
import { RolesForGroupsDto, RolesForUsersDto } from 'src/users/dto/roles-for-groups.dto';
import { PaginationParams, SearchParams } from '../dto/pagination.query';
import { PasswordUpdateDto } from 'src/users/dto/update-user.dto';
import { BufferedFile } from 'src/common/interface/file.model';
import { PaginationParamsForNotification } from 'src/users/dto/delete-notification.dto';
import { UserDto, UserQueryDto } from 'src/users/dto/user-dto';
import { CustomRoleUpdateDto, GetRolesDto } from 'src/users/dto/check-user-role.dto';
import { EmployeeInput, LoginInput, UserContainerGroupsInput, UserInput, WorkSpace } from 'src/graphql/gql-types';
import { IdentifierLabelDto } from '../commonDto/identifier.label.dto';
import {
  SendForgetPasswordWithUsernameQueryDto,
  SendForgetPasswordWithUsernameResponseDto,
} from 'src/users/dto/forget-password.dto';

export interface UserFunctionInterface {
  updateUser(id: string, data: any, header): any;
  getUserContainerGroups(userContainerGroupsInput: UserContainerGroupsInput, header);
  create(data: any, header): any;
  login(loginDto: LoginDto, header);
  loginMobile(loginDto: LoginMobileDto, header);
  logout(isMobile, header);
  checkAccessToken(header);
  autoRefreshToken(autoRefreshTokenDto: AutoRefreshTokenDto, header);
  createGroup(createGroupDto: CreateGroupDto, header): any;
  getUsersWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  getGroupsWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  getRolesWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header);
  updateUserGroup(user_id: string, group_id, header);
  updateGroupById(id: string, groupDto: CreateGroupDto, header);
  deleteRolesFromGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header);
  addRolesToGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header);
  deleteUserGroup(user_id: string, group_id, header);
  removeGroupById(group_id, header);
  getRolesByName(roleName: string, header);
  getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header);
  findUserGroups(user_id: string, header);
  findGroups(neo4jQuery: PaginationParams, header);
  findRoles(neo4jQuery: PaginationParams, header);
  findOneGroupdById(group_id: string, header);
  findOneRoleById(role_id: string, header);
  findOneById(id: string, header);
  findUsersByRealm(neo4jQuery: PaginationParams, header);
  findWithSearchStringByColumn(neo4jQuery: PaginationParams, header, searchColumn, searchString, searchType);
  addRolesToUser(_id: string, userRoles: RolesForGroupsDto, header);
  updateRolesOfUser(_id: string, userRoles: RolesForGroupsDto, header);
  addRolesToUsers(rolesForUsersDto: RolesForUsersDto, header);
  getRolesOfUser(_id: string, header);
  getRolesOfGroup(_id: string, header);
  updateUserPassword(id: string, data: PasswordUpdateDto, header);
  addPictureToUser(id: string, file: BufferedFile, header);
  updatePictureOfUser(id: string, file: BufferedFile, header);
  deletePictureOfUser(id: string, header);

  getMultipleGroup(data: GroupGetDto, header);
  getMultipleUser(data: UserGetDto, header);
  deleteNotificationsOfUser(id: string);
  getNotificationsOfUser(query: PaginationParamsForNotification);
  sendMessageToUser(data: UserDto);
  sendMessageToUserWithEmail(data: UserDto);

  gqlCreateUser(data: UserInput, header);
  gqlUpdate(id: string, data: UserInput, header): any;
  gqlLogin(data: LoginInput, header): any;
  getUserSessions(id: string, header): any;
  deleteUserSession(sessionId: string, header): any;
  impersonateUser(id: string, header): any;
  addRolesToUser(_id: string, userRoles: RolesForGroupsDto, header);
  updateRolesOfUser(_id: string, userRoles: RolesForGroupsDto, header);
  addRolesToUsers(rolesForUsersDto: RolesForUsersDto, header);
  getRolesOfUser(_id: string, header);
  updateUserPassword(id: string, data: PasswordUpdateDto, header);
  addPictureToUser(id: string, file: BufferedFile, header);
  updatePictureOfUser(id: string, file: BufferedFile, header);
  deletePictureOfUser(id: string, header);
  getMultipleGroup(data: GroupGetDto, header);
  getMultipleUser(data: UserGetDto, header);
  getActiveUsers(page: string, limit: string);
  getUnseenNotificationUsers(id: string);
  deleteNotificationsOfUser(id: string);
  getNotificationsOfUser(query: PaginationParamsForNotification);
  sendMessageToUser(data: UserDto);
  sendMessageToUserWithEmail(data: UserDto);
  getGroupByReferenceId(group_reference_id: string, header);

  checkUserRolesForTask(data: any, header);
  addCustomRolesToUser(data: CustomRoleUpdateDto, header);
  deleteCustomRolesFromUser(data: CustomRoleUpdateDto, header);

  updateCustomRolesFromUser(data: CustomRoleUpdateDto, header);

  getUserRolesForTask(data: GetRolesDto, header);

  updateCustomRolesFromUser(data: CustomRoleUpdateDto, header);
  findUsersByRealmV2(neo4jQuery: PaginationParams, header);
  getSupersetToken(getSupersetTokenInput, header);
  gqlCreateEmployeeVirtual(addEmployeeInput: EmployeeInput, header);

  resetPasswordEmail(userMail, header);
  sendForgetPasswordWithUsername(
    query: SendForgetPasswordWithUsernameQueryDto,
  ): Promise<SendForgetPasswordWithUsernameResponseDto>;
  getUserByProperties(data: any, header: any);
  getUsersByReferenceIds(header, referenceIds: UserQueryDto);
  getRolesOfUserV2(_id: string, header);
  updateUserOfEmployee(referenceId, properties);

  updateImageOfUser(pid, properties);
  deleteImageOfUser(pid, properties);
  gqlUpdateUserWorkSpaceRequestType(_id: string, workSpaceInput: WorkSpace[], header);

  controlRequestTypeAndAddUserToContainer(data: IdentifierLabelDto, header);
  controlRequestTypeAndDeleteUserFromContainer(data: IdentifierLabelDto, header);

  getUsersRequestTypes(containerId: string, header);
  getSystemUsers(header);
  controlAndGiveRequestTypeToUsers(header)
  gqlSyncUser(addUserInputs: UserInput, header: any);
   // ŞU AN KULLANILMIYOR AMA İLERİDE GEREKEBİLİRSE KALDIRMAYIN.  (Bir rol tipindeki kullanıcıların tüm workspace ve request type lara erişimi  gerekirse düzenlenebilir.)
  //setWorkSpaceAndAllRequestTypesToUsers(header);

  connectUsersNodeToUsersOwnCompositeRolesWithCompositeRolesRelation(header);
}
export interface UserWorkSpaceFunctionInterface {
  createWorkOrderGroup(createGroupDto: CreateGroupDto, workSpaceId: string, header): any;
  addUsersToGroup(updateUserGroupDto: UpdateUserGroupDto, group_id, header);
  updateGroupById(id: string, groupDto: UpdateGroupDto, header);
  deleteRolesFromGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header);
  addRolesToGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header);
  deleteUserFromGroup(updateUserGroupDto: UpdateUserGroupDto, group_id, header);
  removeGroupById(group_id: string, header);
  getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header);

  findWorkOrderGroups(neo4jQuery: PaginationParams, header);
  findWorkOrderRoles(neo4jQuery: PaginationParams, header);
  findOneGroupdById(group_id: string, header);
  findOneRoleById(role_id: string, header);
  addUserToWorkSpace(workSpaceId: string, userArray: UserIdDto, header);
  removeUserFromWorkSpace(workSpaceId: string, userArray: UserIdDto, header);

  getUsersFromWorkspace(workSpaceId: string, neo4jQuery: PaginationParams, header);
  getWorkSpaceGroupsByWorkSpaceId(workSpaceId: string, neo4jQuery: PaginationParams, header);

  getMultipleGroup(data: GroupGetDto, header);
}

export interface UserWorkSpaceFolderFunctionInterface {
  getFolderGroups(workSpaceId: string, folderId: string, neo4jQuery: PaginationParams, header: any);
  getUsersOfFolder(workSpaceId: string, folderId: string, neo4jQuery: PaginationParams, header: any);
  getUsersOfFolderGroup(workSpaceId: string, folderId: string, groupId: string, header);
  removeGroupById(groupId: any, workSpaceId: string, folderId: string, header: any);
  updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any);
  createFolderGroup(createGroupDto: CreateGroupDto, workSpaceId: string, folderId: string, header: any);
  addUserToFolderGroup(groupId: string, folderId: string, workSpaceId: string, userArray: UserIdDto, header: any);

  findOneGroupById(groupId: string, header);

  addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any);
  removeUsersFromFolder(folderId: string, workSpaceId: string, userArray: UserIdDto, header: any);
  removeUsersFromFolderGroup(groupId: string, folderId: string, workSpaceId: string, userArray: UserIdDto, header: any);
  addUsersToFolder(folderId: string, workSpaceId: string, userArray: UserIdDto, header: any);
}

export interface UserWorkSpaceProjectFunctionInterface {
  getProjectGroups(workSpaceId: string, projectId: string, neo4jQuery: PaginationParams, header: any);
  getUsersOfProject(workSpaceId: string, projectId: string, neo4jQuery: PaginationParams, header: any);
  getUsersOfProjectGroup(workSpaceId: string, projectId: string, groupId: string, header);
  removeGroupById(groupId: any, workSpaceId: string, projectId: string, header: any);
  updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any);
  createProjectGroup(createGroupDto: CreateGroupDto, workSpaceId: string, projectId: string, header: any);
  addUserToProjectGroup(groupId: string, projectId: string, workSpaceId: string, userArray: UserIdDto, header: any);

  findOneGroupById(groupId: string, header);

  addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any);
  removeUsersFromProject(projectId: string, workSpaceId: string, userArray: UserIdDto, header: any);
  removeUsersFromProjectGroup(
    groupId: string,
    projectId: string,
    workSpaceId: string,
    userArray: UserIdDto,
    header: any,
  );
  addUsersToProject(projectId: string, workSpaceId: string, userArray: UserIdDto, header: any);
}
