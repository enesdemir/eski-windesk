import { Inject, Injectable } from '@nestjs/common';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserWorkSpaceProjectFunctionInterface } from 'src/common/interface/user.func.interface';
import { PaginationParams } from 'src/common/dto/pagination.query';
import { CreateGroupDto, UpdateGroupDto } from '../dto/create-group.dto';
import { RolesForGroupsDto } from '../dto/roles-for-groups.dto';
import { UserIdDto } from '../dto/create-user.dto';

/**
 * UserWorkSpaceFolder Service
 */
@Injectable()
export class UserWorkSpaceProjectService {

    /**
   * Get userRepository instance from BaseInterfaceRepository
   * @param {UserWorkSpaceProjectFunctionInterface} UserWorkSpaceProjectFunctionInterface
   */
  constructor(
    @Inject(RepositoryEnums.USER_WORKSPACE_PROJECT)
    private readonly userWorkSpaceProjectRepository: UserWorkSpaceProjectFunctionInterface,
  ) {}



  async findOneGroupById(groupId: string, header) {
    return this.userWorkSpaceProjectRepository.findOneGroupById(groupId, header);
  }

   /**
   * find All UserGroup
   */

   getProjectGroups(workSpaceId:string,projectId:string,neo4jQuery: PaginationParams, header) {
     return this.userWorkSpaceProjectRepository.getProjectGroups(workSpaceId,projectId,neo4jQuery,header);
   }
 

   /**
   * find All Users
   */

   getUsersOfProject(workSpaceId:string,projectId:string,neo4jQuery: PaginationParams, header) {
     return this.userWorkSpaceProjectRepository.getUsersOfProject(workSpaceId,projectId,neo4jQuery,header);
   }

    /**
   * find All Users
   */

    getUsersOfProjectGroup(workSpaceId:string,projectId:string,groupId:string, header) {
      return this.userWorkSpaceProjectRepository.getUsersOfProjectGroup(workSpaceId,projectId,groupId,header);
    }
 

    /**
     * add UserGroup
     */

    createProjectGroup(createGroupDto: CreateGroupDto,workSpaceId:string,projectId:string, header: any){
        return this.userWorkSpaceProjectRepository.createProjectGroup(createGroupDto,workSpaceId,projectId,header);

   }


    /**
   * delete a userGroup
   */

    removeGroupById(groupId: any, workSpaceId:string, projectId:string, header: any) {
      return this.userWorkSpaceProjectRepository.removeGroupById(groupId,workSpaceId,projectId,header);
    }

    /**
     * update a userGroup
     */

    updateGroupById(groupId: string, groupDto: UpdateGroupDto, header: any){
        return this.userWorkSpaceProjectRepository.updateGroupById(groupId,groupDto,header);
    }

    /**
     * add user to userGroup
     */

    addUserToProjectGroup( groupId: string, projectId:string,workSpaceId:string, userArray:UserIdDto,header:any){
      return this.userWorkSpaceProjectRepository.addUserToProjectGroup(groupId, projectId,workSpaceId, userArray,header);
    }

      /**
     * add roles to Group
     */

    async addRolesToGroup(groupId: string, rolesForGroupDto: RolesForGroupsDto, header: any) {

        return this.userWorkSpaceProjectRepository.addRolesToGroup(groupId, rolesForGroupDto, header);
    }

   /**
     * update roles a Group
     */

  //  async updateRolesAGroup(groupId: string, rolesForGroupDto: UpdateGroupDto, header: any){
  //   return this.updateRolesAGroup(groupId,rolesForGroupDto,header);
  //   }

    /**
     * delete users from folder
     */

   async removeUsersFromProject(projectId:string,workSpaceId:string, userArray:UserIdDto,header:any){
    return this.userWorkSpaceProjectRepository.removeUsersFromProject(projectId,workSpaceId,userArray,header);
    }

    /**
       * delete users from folder
       */

    async addUsersToProject(projectId:string,workSpaceId:string,userArray:UserIdDto,header: any){
      return this.userWorkSpaceProjectRepository.addUsersToProject(projectId,workSpaceId,userArray,header);
    }

    /**
           * remove users from folder group
           */

    async removeUsersFromProjectGroup(groupId:string,projectId: string, workSpaceId: string, userArray: UserIdDto, header: any){
        return this.userWorkSpaceProjectRepository.removeUsersFromProjectGroup(groupId,projectId,workSpaceId,userArray,header);
    }
}