/* eslint-disable @typescript-eslint/no-var-requires */
import { Inject, Injectable, Logger, forwardRef } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { RepositoryEnums } from 'src/common/const/repository.enum';

import { UserFunctionInterface } from 'src/common/interface/user.func.interface';
import { PaginationParams, SearchParams } from 'src/common/dto/pagination.query';
import { CreateGroupDto, GroupGetDto } from '../dto/create-group.dto';
import { CreateUserDto, UserGetDto } from '../dto/create-user.dto';
import { RolesForGroupsDto, RolesForUsersDto } from '../dto/roles-for-groups.dto';
import { PasswordUpdateDto, UpdateUserDto } from '../dto/update-user.dto';
import { BufferedFile } from 'src/common/interface/file.model';
import { NotificationDeleteDto, PaginationParamsForNotification } from '../dto/delete-notification.dto';
import { UserInput, User, LoginInput, UserContainerGroupsInput, EmployeeInput, WorkSpace } from 'src/graphql/gql-types';
import { UserDto, UserDtoWithEmail, UserQueryDto } from '../dto/user-dto';
import { CustomRoleUpdateDto, GetRolesDto } from '../dto/check-user-role.dto';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { RedisService } from 'src/redis/service/redis.service';
import {
  SendForgetPasswordWithUsernameQueryDto,
  SendForgetPasswordWithUsernameResponseDto,
} from '../dto/forget-password.dto';
import { FeatureFlagService } from '@signumtte/flag-sdk';
import { FreeIPAService } from './freeipa.service';
import { FreeIPAUserDto, Gender } from '../dto/freeipa-user.dto';
import { UserCreationJobData } from '../processors/user-creation.processor';
import { CronRepoInterface } from 'src/cron/cron.interface';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';

/**
 * User Service
 */
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);
  
  /**
   * Get userRepository instance from BaseInterfaceRepository
   * @param {UserFunctionInterface} UserFunctionInterface
   */
  constructor(
    @Inject(RepositoryEnums.USER)
    private readonly userRepository: UserFunctionInterface,
    @Inject(RedisService) private readonly redisService: RedisService,
    private readonly featureFlagService: FeatureFlagService,
    private readonly freeIPAService: FreeIPAService,
    @InjectQueue('user-creation') private readonly userCreationQueue: Queue,

    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,

    @Inject(forwardRef(() => RepositoryEnums.CRON))
    private readonly cronRepository: CronRepoInterface,

  ) {}

  /**
   * find All User
   */
  async findUsersByRealm(neo4jQuery: PaginationParams, header) {
    // const cachedData = await this.redisService.get(
    //   "berko",
    // );
    //if (cachedData) {
    //console.log(`Getting data from cache!`);
    //return JSON.parse(cachedData);
    //}
    // else {
    const data = await this.userRepository.findUsersByRealm(neo4jQuery, header);
    // await this.redisService.setWithExpiry("berko", JSON.stringify(data),300);
    return data;
    //}
  }

  /**
   * find All User
   */

  getGroupsMember(groupId: string, neo4jQuery: PaginationParams, header) {
    return this.userRepository.getGroupsMember(groupId, neo4jQuery, header);
  }

  /**
   * find All User
   */

  getUsersWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header) {
    return this.userRepository.getUsersWithSearchString(searchParams, neo4jQuery, header);
  }

  /**
   * find All User
   */

  getGroupsWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header) {
    return this.userRepository.getGroupsWithSearchString(searchParams, neo4jQuery, header);
  }

  /**
   * find All User
   */

  getRolesWithSearchString(searchParams: SearchParams, neo4jQuery: PaginationParams, header) {
    return this.userRepository.getRolesWithSearchString(searchParams, neo4jQuery, header);
  }
  /**
   * find All User
   */

  findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType: SearchType) {
    return this.userRepository.findWithSearchStringByColumn(header, neo4jQuery, searchColumn, searchString, searchType);
  }
  /**
   * find All User
   */

  findGroups(neo4jQuery: PaginationParams, header) {
    return this.userRepository.findGroups(neo4jQuery, header);
  }

  getUserContainerGroups(userContainerGroupsInput: UserContainerGroupsInput, header) {
    return this.userRepository.getUserContainerGroups(userContainerGroupsInput, header);
  }

  /**
   * find All User
   */

  getRolesByName(roleName: string, header) {
    return this.userRepository.getRolesByName(roleName, header);
  }

  /**
   * find All User
   */

  findUserGroups(user_id, header) {
    return this.userRepository.findUserGroups(user_id, header);
  }

  getGroupByReferenceId(id, header) {
    return this.userRepository.getGroupByReferenceId(id, header);
  }

  /**
   * find All User
   */

  findRoles(neo4jQuery: PaginationParams, header) {
    return this.userRepository.findRoles(neo4jQuery, header);
  }

  /**
   * find One by userId
   */

  async findOne(id: string, header) {
    return this.userRepository.findOneById(id, header);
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

  async updateUserGroup(user_id: string, group_id, header) {
    return this.userRepository.updateUserGroup(user_id, group_id, header);
  }

  /**
   * find One by userId
   */

  async deleteUserGroup(user_id: string, group_id, header) {
    return this.userRepository.deleteUserGroup(user_id, group_id, header);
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

  create(createUserDto: CreateUserDto, header) {
    return this.userRepository.create(createUserDto, header);
  }

  login(loginDto, header) {
    return this.userRepository.login(loginDto, header);
  }

  loginMobile(loginDto, header) {
    return this.userRepository.loginMobile(loginDto, header);
  }

  logout(isMobile, header) {
    return this.userRepository.logout(isMobile, header);
  }

  autoRefreshToken(autoRefreshTokenDto, header) {
    return this.userRepository.autoRefreshToken(autoRefreshTokenDto, header);
  }

  checkAccessToken(header) {
    return this.userRepository.checkAccessToken(header);
  }
  /**
   * create user
   */

  createGroup(createGroupDto: CreateGroupDto, header) {
    return this.userRepository.createGroup(createGroupDto, header);
  }

  /**
   * update user with userId
   */

  async updateUser(id: string, updateUserDto: UpdateUserDto, header) {
    return this.userRepository.updateUser(id, updateUserDto, header);
  }

  async removeGroupById(id: string, header) {
    return await this.userRepository.removeGroupById(id, header);
  }

  async updateGroupById(id: string, groupDto: CreateGroupDto, header) {
    return await this.userRepository.updateGroupById(id, groupDto, header);
  }

  async addRolesToUser(_id: string, userRoles: RolesForGroupsDto, header) {
    return await this.userRepository.addRolesToUser(_id, userRoles, header);
  }

  async updateRolesOfUser(_id: string, userRoles: RolesForGroupsDto, header) {
    return await this.userRepository.updateRolesOfUser(_id, userRoles, header);
  }

  async addRolesToUsers(rolesForUsersDto: RolesForUsersDto, header) {
    return await this.userRepository.addRolesToUsers(rolesForUsersDto, header);
  }

  async getRolesofUser(_id: string, header) {
    return await this.userRepository.getRolesOfUser(_id, header);
  }

  async getRolesOfGroup(_id: string, header) {
    return await this.userRepository.getRolesOfGroup(_id, header);
  }

  async updateUserPassword(id: string, data: PasswordUpdateDto, header) {
    return await this.userRepository.updateUserPassword(id, data, header);
  }

  async addPictureToUser(id: string, file: BufferedFile, header) {
    return await this.userRepository.addPictureToUser(id, file, header);
  }

  async updatePictureOfUser(id: string, file: BufferedFile, header) {
    return await this.userRepository.updatePictureOfUser(id, file, header);
  }

  async deletePictureOfUser(id: string, header) {
    return await this.userRepository.deletePictureOfUser(id, header);
  }

  async getMultipleGroup(data: GroupGetDto, header) {
    return await this.userRepository.getMultipleGroup(data, header);
  }

  async getMultipleUser(data: UserGetDto, header) {
    return await this.userRepository.getMultipleUser(data, header);
  }

  async getActiveUsers(page: string, limit: string) {
    return await this.userRepository.getActiveUsers(page, limit);
  }

  async getUnseenNotificationUsers(id: string) {
    return await this.userRepository.getUnseenNotificationUsers(id);
  }

  async deleteNotificationsOfUser(id: string) {
    return await this.userRepository.deleteNotificationsOfUser(id);
  }

  async getNotificationsOfUser(query: PaginationParamsForNotification) {
    return await this.userRepository.getNotificationsOfUser(query);
  }

  async sendMessageToUser(data: UserDto) {
    return await this.userRepository.sendMessageToUser(data);
  }

  async sendMessageToUserWithEmail(data: UserDtoWithEmail) {
    return await this.userRepository.sendMessageToUserWithEmail(data);
  }

  async gqlUpdateUser(id: string, updateUserInput: UserInput, header) {
    // Check if FreeIPA integration is enabled via feature flag
     this.logger.debug(
      this.featureFlagService.getCachedFlags(process.env.FEATURE_FLAG_CUSTOMER, process.env.FEATURE_FLAG_STAGE_NAME),
    );
   if (await this.featureFlagService.isFeatureEnabled('sync_users_to_freeipa')) {
      try {
        if (updateUserInput.isActive !== undefined && updateUserInput.isActive !== null) {
          // Fetch the user by id to reliably get their username
          const user = await this.userRepository.findOneById(id, header);
          const username = user.properties.username;
          const isActive = updateUserInput.isActive;
          this.logger.log(
            `Updating user ${username} status to ${isActive ? 'active' : 'inactive'} via N8N integration`,
          );
          await this.freeIPAService.enableDisableUserN8nIntegration(username, isActive);
          this.logger.log(`User ${username} status updated successfully via N8N integration`);
        }
      } catch (error) {
        this.logger.error(`Failed to update user status via N8N integration: ${error.message}`, error.stack);
        throw error;
      }
   }
    return await this.userRepository.gqlUpdate(id, updateUserInput, header);
  }

  async getUserSessions(id: string, header) {
    return await this.userRepository.getUserSessions(id, header);
  }

  async deleteUserSession(sessionId: string, header) {
    return await this.userRepository.deleteUserSession(sessionId, header);
  }

  async impersonateUser(userId: string, header) {
    return await this.userRepository.impersonateUser(userId, header);
  }

  async checkUserRolesForTask(data: CustomRoleUpdateDto, header) {
    return await this.userRepository.checkUserRolesForTask(data, header);
  }

  async addCustomRolesToUser(data: CustomRoleUpdateDto, header) {
    return await this.userRepository.addCustomRolesToUser(data, header);
  }

  async deleteCustomRolesFromUser(data: CustomRoleUpdateDto, header) {
    return await this.userRepository.deleteCustomRolesFromUser(data, header);
  }

  async gqlCreateUser(addUserInput: UserInput, header) {
    // Check if FreeIPA integration is enabled via feature flag
    this.logger.debug(this.featureFlagService.getCachedFlags(process.env.FEATURE_FLAG_CUSTOMER,process.env.FEATURE_FLAG_STAGE_NAME))
    if (await this.featureFlagService.isFeatureEnabled('sync_users_to_freeipa')) {
      try {
        this.logger.log('New user creation flow enabled - Creating user ONLY in FreeIPA (skipping Keycloak)');
        
        // Map UserInput to FreeIPAUserDto
        const freeIPAUserData: FreeIPAUserDto = this.mapUserInputToFreeIPA(addUserInput, null);
        
        // Create user in FreeIPA only
        const freeIPAResult = await this.freeIPAService.createUser(freeIPAUserData);
        
        this.logger.log(`User ${freeIPAUserData.uid} created successfully in FreeIPA`);
        
        await new Promise(resolve => setTimeout(resolve, 5000));
        const user = await this.userRepository.gqlSyncUser(addUserInput, header);



        // Return FreeIPA result
        return {
          username: freeIPAUserData.uid,
          firstName: freeIPAUserData.givenname,
          lastName: freeIPAUserData.sn,
          email: freeIPAUserData.mail,
          referenceId: user.referenceId,
          freeipa: {
            success: true,
            uid: freeIPAResult.uid,
            message: 'User created in FreeIPA only',
            result: freeIPAResult,
          }
        };
      } catch (error) {
        this.logger.error(`Failed to create user in FreeIPA: ${error.message}`, error.stack);
        throw error;
      }
    }
    
    // Default flow: Create user in Keycloak only (when feature flag is disabled)
    this.logger.log('Using default flow - Creating user in Keycloak');
    return await this.userRepository.gqlCreateUser(addUserInput, header);
  }

  /**
   * Map UserInput (GraphQL input) to FreeIPAUserDto
   * Adjust the mapping based on your UserInput structure
   */
  private mapUserInputToFreeIPA(userInput: UserInput, keycloakUser: any | null): FreeIPAUserDto {
    // Generate UID from username or other identifier
    // You can customize this logic based on your requirements
    const uid = userInput.username || keycloakUser?.username || `u${Date.now()}`;
    
    this.logger.debug(`Mapping UserInput to FreeIPA - Full UserInput: ${JSON.stringify(userInput)}`);
    
    // Helper function to get attribute value by key
    const getAttributeValue = (key: string): string | undefined => {
      if (!userInput.newAttributes) return undefined;
      const attr = userInput.newAttributes.find(a => a?.key === key);
      return attr?.value?.toString();
    };
    
    // Map gender if available - check both direct field and attributes
    let cinsiyet: Gender | undefined;
    const genderValue = (userInput as any).gender || getAttributeValue('gender') || getAttributeValue('cinsiyet');
    
    this.logger.debug(`Gender mapping - Raw userInput.gender: ${(userInput as any).gender}`);
    this.logger.debug(`Gender mapping - genderValue: ${genderValue}`);
    
    if (genderValue) {
      const genderLower = genderValue.toLowerCase();
      if (genderLower === 'erkek' || genderLower === 'male' || genderLower === 'm') {
        cinsiyet = Gender.ERKEK;
      } else if (genderLower === 'kadin' || genderLower === 'kadın' || genderLower === 'female' || genderLower === 'f') {
        cinsiyet = Gender.KADIN;
      }
    }
    
    this.logger.debug(`Gender mapping - Final cinsiyet: ${cinsiyet}`);
    
    // Extract pid - it can be used for both personelno and sicilno
    const pid = userInput.pid || getAttributeValue('pid') || getAttributeValue('personelno') || getAttributeValue('sicilno');
    
    // Extract employeeType from employeeCategoryStr
    const employeeType = userInput.employeeType || getAttributeValue('employeeCategoryStr') || getAttributeValue('employeeType');
    
    // Create FreeIPA user data object
    const freeIPAUserData: FreeIPAUserDto = {
      // Required fields
      uid: uid,
      givenname: userInput.firstName || getAttributeValue('firstName') || 'N/A',
      sn: userInput.lastName || getAttributeValue('lastName') || 'N/A',
      displayname: `${userInput.firstName || ''} ${userInput.lastName || ''}`.trim() || uid,
      userpassword: userInput.newPassword || getAttributeValue('temporaryPassword') || getAttributeValue('password') || 'ChangeMe!123',
      
      // Optional custom schema fields - map from userInput.newAttributes
      tcno: userInput.username.replace('k',''), // government ID mapped from username
      cinsiyet: cinsiyet,
      mym: 1,
      personelno: pid,
      pozisyonadi: userInput.jobTitle || getAttributeValue('jobTitle') || getAttributeValue('pozisyonadi'),
      sicilno: pid,
      employeetype: employeeType,
      birimadi: userInput.department || getAttributeValue('birimadi') || getAttributeValue('birimAdi') || getAttributeValue('department'),
      
      // Standard fields
      mail: userInput.email || getAttributeValue('email'),
      mobile: userInput.phone || getAttributeValue('mobile') || getAttributeValue('phoneNumber') || getAttributeValue('phone'),
    };
    
    this.logger.debug(`Mapped UserInput to FreeIPA: ${JSON.stringify(freeIPAUserData)}`);
    
    return freeIPAUserData;
  }

  async gqlLogin(loginInput: LoginInput, header) {
    return await this.userRepository.gqlLogin(loginInput, header);
  }

  async updateCustomRolesFromUser(data: CustomRoleUpdateDto, header) {
    return await this.userRepository.updateCustomRolesFromUser(data, header);
  }

  async getUserRolesForTask(data: GetRolesDto, header) {
    return await this.userRepository.getUserRolesForTask(data, header);
  }

  async findUsersByRealmV2(neo4jQuery: PaginationParams, header) {
    return await this.userRepository.findUsersByRealmV2(neo4jQuery, header);
  }
  async getSupersetToken(getSupersetTokenInput, header) {
    return await this.userRepository.getSupersetToken(getSupersetTokenInput, header);
  }
  async gqlCreateEmployeeVirtual(addEmployeeInput: EmployeeInput, header) {
    return await this.userRepository.gqlCreateEmployeeVirtual(addEmployeeInput, header);
  }

  async resetPasswordEmail(email, header) {
    return await this.userRepository.resetPasswordEmail(email, header);
  }

  async sendForgetPasswordUsername(
    query: SendForgetPasswordWithUsernameQueryDto,
  ): Promise<SendForgetPasswordWithUsernameResponseDto> {
    return await this.userRepository.sendForgetPasswordWithUsername(query);
  }

  async getUserByProperties(data: any, header: any) {
    return await this.userRepository.getUserByProperties(data, header);
  }

  async getUsersByReferenceIds(header, referenceIds: UserQueryDto) {
    return await this.userRepository.getUsersByReferenceIds(header, referenceIds);
  }
  async getRolesOfUserV2(_id: string, header) {
    return await this.userRepository.getRolesOfUserV2(_id, header);
  }
  async updateUserOfEmployee(referenceId, properties) {
    return await this.userRepository.updateUserOfEmployee(referenceId, properties);
  }

  async updateImageOfUser(pid, properties) {
    return await this.userRepository.updateImageOfUser(pid, properties);
  }

  async deleteImageOfUser(pid, properties) {
    return await this.userRepository.deleteImageOfUser(pid, properties);
  }

  async gqlUpdateUserWorkSpaceRequestType(_id: string, workSpaceInput: WorkSpace[], header) {
    return await this.userRepository.gqlUpdateUserWorkSpaceRequestType(_id, workSpaceInput, header);
  }

  async getUsersRequestTypes(containerId: string, header) {
    return await this.userRepository.getUsersRequestTypes(containerId, header);
  }

  async getSystemUsers(header) {
    return await this.userRepository.getSystemUsers(header);
  }

  async controlAndGiveRequestTypeToUsers(header) {
     return await this.userRepository.controlAndGiveRequestTypeToUsers(header);
  }

  async getTopLevelIssueRequestTypes(header) {
    const { user, workspaceid } = header;

    if(!user?.id || !workspaceid) {
      throw new Error("User ID and Workspace ID are required");
    }

    const cypher = `
      MATCH (u:User)--(w:WorkSpace)-[wir]-(root:IssueRequestType)
      WHERE w.referenceId = $workspaceId
        AND u.referenceId = $userId
        AND wir.userId = $userId
      
      // Filter: Ensure the node is top-level by checking it has NO parent
      WHERE NOT (root)<-[:PARENT_OF]-(:IssueRequestType)
      
      RETURN DISTINCT root.referenceId, root.referenceCode
    `;

    const results = await this.neo4jService.read(cypher, { workspaceId: workspaceid, userId: user.id });

    return results.records.map(record => ({
      requestTypeReferenceId: record.get('root.referenceId'),
      requestTypeReferenceCode: record.get('root.referenceCode')
    }));
  }

  async connectUsersNodeToUsersOwnCompositeRolesWithCompositeRolesRelation(header) {
     return await this.userRepository.connectUsersNodeToUsersOwnCompositeRolesWithCompositeRolesRelation(header)
  }
}

   // ŞU AN KULLANILMIYOR AMA İLERİDE GEREKEBİLİRSE KALDIRMAYIN.  (Bir rol tipindeki kullanıcıların tüm workspace ve request type lara erişimi  gerekirse düzenlenebilir.)
  // async setWorkSpaceAndAllRequestTypesToUsers(header) {
  //   return await this.userRepository.setWorkSpaceAndAllRequestTypesToUsers(header);
  // }

