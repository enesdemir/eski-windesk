/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserWorkSpaceFunctionInterface } from 'src/common/interface/user.func.interface';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { CreateGroupDto, GroupGetDto, UpdateGroupDto } from '../dto/create-group.dto';
import { UpdateUserGroupDto, UserIdDto } from '../dto/create-user.dto';

/**
 * User Service
 */
@Injectable()
export class UserWorkSpaceService {
  /**
   * Get userRepository instance from BaseInterfaceRepository
   * @param {UserFunctionInterface} UserFunctionInterface
   */
  constructor(
    @Inject(RepositoryEnums.USER_WORKSPACE)
    private readonly userRepository: UserWorkSpaceFunctionInterface,
  ) {}

  /**
   * find All User
   */

  getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header) {
    return this.userRepository.getGroupsMember(groupId, neo4jQuery, header);
  }

  /**
   * find All User
   */

  getWorkOrderGroups(neo4jQuery: PaginationParams, header) {
    return this.userRepository.findWorkOrderGroups(neo4jQuery, header);
  }

  /**
   * find All User
   */

  getWorkOrderRoles(neo4jQuery: PaginationParams, header) {
    return this.userRepository.findWorkOrderRoles(neo4jQuery, header);
  }

  /**
   * find One by userId
   */
 
  async findOneGroupdById(group_id: string, header) {
    return this.userRepository.findOneGroupdById(group_id, header);
  }

  /**
   * find One by userId
   */

  async findOneRoleById(role_id: string, header) {
    return this.userRepository.findOneRoleById(role_id, header);
  }

  /**
   * find One by userId
   */

  async addUsersToGroup(updateUserGroupDto: UpdateUserGroupDto, group_id, header) {
    return this.userRepository.addUsersToGroup(updateUserGroupDto, group_id, header);
  }

  /**
   * find One by userId
   */
  async deleteUserFromGroup(updateUserGroupDto: UpdateUserGroupDto, group_id, header) {
    return this.userRepository.deleteUserFromGroup(updateUserGroupDto, group_id, header);
  }

  /**
   * find One by userId
   */

  async addRolesToGroup(group_id: string, rolesForGroupDto: RolesForGroupsDto, header) {
    return this.userRepository.addRolesToGroup(group_id, rolesForGroupDto, header);
  }

  /**
   * find One by userId
   */

  async deleteRolesFromGroups(group_id: string, rolesForGroupDto: RolesForGroupsDto, header) {
    return this.userRepository.deleteRolesFromGroup(group_id, rolesForGroupDto, header);
  }

  /**
   * create user
   */

  createWorkOrderGroup(createGroupDto: CreateGroupDto, workSpaceId: string, header) {
    return this.userRepository.createWorkOrderGroup(createGroupDto, workSpaceId, header);
  }


  async removeGroupById(id: string, header) {
    return await this.userRepository.removeGroupById(id, header);
  }

  async updateGroupById(id: string, groupDto: UpdateGroupDto, header) {
    return await this.userRepository.updateGroupById(id, groupDto, header);
  }

  async addUserToWorkSpace(workSpaceId: string, userArray: UserIdDto, header) {
    return await this.userRepository.addUserToWorkSpace(workSpaceId, userArray, header);
  }


  async removeUserFromWorkSpace(workSpaceId: string, userArray: UserIdDto, header) {
    return await this.userRepository.removeUserFromWorkSpace(workSpaceId, userArray, header);
  }

  async getUsersFromWorkspace(workSpaceId: string, neo4jQuery: PaginationParams, header) {
    return await this.userRepository.getUsersFromWorkspace(workSpaceId, neo4jQuery, header);
  }


  async getWorkSpaceGroupsByWorkSpaceId(workSpaceId: string, neo4jQuery: PaginationParams, header) {
    return await this.userRepository.getWorkSpaceGroupsByWorkSpaceId(workSpaceId, neo4jQuery, header);
  }

  async getMultipleGroup(data: GroupGetDto, header) {
    return await this.userRepository.getMultipleGroup(data, header);
  }
}
